import { withDb } from "./db.js";

type Bucket = { count: number; resetAt: number };
type Result = { ok: boolean; retryAfterSec: number };

const buckets = new Map<string, Bucket>();

/** Contador local: só usado se o banco falhar (ou o 026 ainda não rodou). */
function memoryLimit(key: string, limit: number, windowMs: number): Result {
  const now = Date.now();
  const existing = buckets.get(key);
  if (!existing || existing.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, retryAfterSec: 0 };
  }
  if (existing.count >= limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }
  existing.count += 1;
  return { ok: true, retryAfterSec: 0 };
}

/**
 * Rate limit por chave (IP + ação), compartilhado entre instâncias via Postgres (db/026).
 * Um Map em memória sozinho não serve em serverless: zera a cada cold start e cada
 * instância tem o seu. O contador local continua valendo junto, como piso, se o banco cair.
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowMs: number,
): Promise<Result> {
  const local = memoryLimit(key, limit, windowMs);
  if (!local.ok) return local;
  try {
    const retry = await withDb(async (db) => {
      const { rows } = await db.query(
        "SELECT hit_rate_limit($1, $2, $3) AS retry",
        [key, limit, Math.ceil(windowMs / 1000)],
      );
      return Number(rows[0]?.retry ?? 0);
    });
    return retry > 0 ? { ok: false, retryAfterSec: retry } : local;
  } catch (error) {
    console.error("rateLimit: banco indisponível, usando contador local", error);
    return local;
  }
}

export function clientIp(req: { headers: Record<string, string | string[] | undefined> }) {
  const xf = req.headers["x-forwarded-for"];
  if (typeof xf === "string" && xf.trim()) {
    return xf.split(",")[0]?.trim() || "unknown";
  }
  if (Array.isArray(xf) && xf[0]) {
    return xf[0].split(",")[0]?.trim() || "unknown";
  }
  return "unknown";
}
