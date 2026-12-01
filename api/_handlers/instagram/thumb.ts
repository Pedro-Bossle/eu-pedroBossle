import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, requireSession } from "../../_lib/auth.js";
import { withAuth } from "../../_lib/db.js";
import { ig, loadIgCredential } from "../../_lib/instagram.js";

/**
 * Imagem (ou vídeo) de um post publicado, sempre com link válido.
 * GET ?id=<media id>&kind=thumb|media → 302 para o CDN do Instagram.
 *
 * Os links do CDN do Instagram são assinados e vencem (parâmetro oe=, em hexa);
 * o link guardado na sincronização passa a dar 403. Aqui, se o guardado ainda
 * vale, redireciona direto; se venceu, pede um novo à API, guarda e redireciona.
 */
const expiresAt = (url: string): number | null => {
  try {
    const oe = new URL(url).searchParams.get("oe");
    return oe && /^[0-9a-f]+$/i.test(oe) ? parseInt(oe, 16) * 1000 : null;
  } catch {
    return null;
  }
};

const pick = (kind: string, m: { media_url?: string; thumbnail_url?: string }) =>
  (kind === "media" ? m.media_url : m.thumbnail_url || m.media_url) || "";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!(await requireSession(req, res))) return;
  const id = String(req.query.id ?? "");
  const kind = req.query.kind === "media" ? "media" : "thumb";
  if (!/^\d{5,30}$/.test(id)) return json(res, 400, { error: "id inválido" });

  try {
    const url = await withAuth(async (db) => {
      const { rows } = await db.query(`SELECT media_url, thumbnail_url FROM ig_media WHERE id = $1`, [id]);
      const stored = pick(kind, (rows[0] ?? {}) as { media_url?: string; thumbnail_url?: string });
      const exp = stored ? expiresAt(stored) : null;
      // Ainda vale por pelo menos 10 minutos (ou não tem prazo): usa o guardado
      if (stored && (exp === null || exp > Date.now() + 10 * 60_000)) return stored;

      const cred = await loadIgCredential(db);
      if (!cred) return stored;
      try {
        const fresh = await ig<{ media_url?: string; thumbnail_url?: string }>(cred.token, id, {
          params: { fields: "media_url,thumbnail_url" },
        });
        await db.query(`UPDATE ig_media SET media_url = $2, thumbnail_url = $3 WHERE id = $1`, [
          id,
          fresh.media_url ?? "",
          fresh.thumbnail_url ?? "",
        ]);
        return pick(kind, fresh) || stored;
      } catch {
        return stored;
      }
    });

    if (!url) return json(res, 404, { error: "Sem imagem" });
    const exp = expiresAt(url);
    const ttl = exp ? Math.max(60, Math.min(86_400, Math.floor((exp - Date.now()) / 1000) - 600)) : 3600;
    res.setHeader("Cache-Control", `private, max-age=${ttl}`);
    res.setHeader("Referrer-Policy", "no-referrer");
    res.statusCode = 302;
    res.setHeader("Location", url);
    return res.end();
  } catch (error) {
    console.error(error);
    return json(res, 500, { error: "Falha ao buscar a imagem" });
  }
}
