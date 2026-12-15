import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, readBody } from "../../_lib/auth.js";
import { clientIp, rateLimit } from "../../_lib/rateLimit.js";
import { FetchBlocked, safeFetch } from "../../_lib/safeFetch.js";

/**
 * Diagnóstico grátis do site (página pública): baixa só o HTML da home e
 * confere o que mais faz um negócio local perder cliente. Não guarda nada.
 */
export type DiagCheck = { id: string; ok: boolean; weight: number; value?: string };

const UA = "Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Mobile Safari/537.36 DevBossleDiagnostico/1.0";

function normalize(raw: string): URL | null {
  const s = raw.trim().replace(/\s+/g, "");
  if (!s || s.length > 300) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`);
    if (!/^https?:$/.test(u.protocol) || !u.hostname.includes(".")) return null;
    return u;
  } catch {
    return null;
  }
}

const has = (re: RegExp, html: string) => re.test(html);
const attr = (html: string, re: RegExp) => html.match(re)?.[1]?.trim() ?? "";

/** Notas do HTML da home (sem rede: dá para testar). */
export function analyzeHtml(html: string, finalUrl: string, ms: number, bytes: number) {
  const kb = Math.round(bytes / 1024);
  const title = attr(html, /<title[^>]*>([^<]{0,200})<\/title>/i);
  const desc = attr(html, /<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) || attr(html, /<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i);
  const imgs = html.match(/<img\b[^>]*>/gi) ?? [];
  const noAlt = imgs.filter((i) => !/\balt=["'][^"']+["']/i.test(i)).length;

  const checks: DiagCheck[] = [
    { id: "https", ok: finalUrl.startsWith("https://"), weight: 12 },
    { id: "mobile", ok: has(/<meta[^>]+name=["']viewport["'][^>]*width=device-width/i, html), weight: 16 },
    { id: "speed", ok: ms < 1800 && kb < 900, weight: 12, value: `${(ms / 1000).toFixed(1)} s · ${kb} KB` },
    { id: "whatsapp", ok: has(/(wa\.me\/|api\.whatsapp\.com|whatsapp:\/\/|web\.whatsapp\.com)/i, html), weight: 18 },
    { id: "phone", ok: has(/href=["']tel:/i, html), weight: 5 },
    { id: "title", ok: title.length >= 10 && title.length <= 70, weight: 8, value: title.slice(0, 70) },
    { id: "description", ok: desc.length >= 50 && desc.length <= 170, weight: 8 },
    { id: "local", ok: has(/"@type"\s*:\s*"(LocalBusiness|Organization|ProfessionalService|Restaurant|Store|[A-Za-z]+Business|Dentist|Physician|AutoRepair|LegalService|BeautySalon|HairSalon|VeterinaryCare)"/i, html) || has(/google\.com\/maps|maps\.google|goo\.gl\/maps/i, html), weight: 8 },
    { id: "share", ok: has(/<meta[^>]+property=["']og:image["']/i, html), weight: 6 },
    { id: "h1", ok: has(/<h1[\s>]/i, html), weight: 3 },
    { id: "alt", ok: imgs.length === 0 || noAlt / imgs.length < 0.3, weight: 2, value: imgs.length ? `${imgs.length - noAlt}/${imgs.length}` : "" },
    { id: "analytics", ok: has(/(googletagmanager\.com|gtag\(|google-analytics\.com|fbq\(|connect\.facebook\.net)/i, html), weight: 2 },
  ];
  const total = checks.reduce((s, c) => s + c.weight, 0);
  const score = Math.round((checks.reduce((s, c) => s + (c.ok ? c.weight : 0), 0) / total) * 100);
  return { title, score, checks };
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  const body = readBody<{ url?: string }>(req);
  const url = normalize(String(body?.url ?? ""));
  if (!url) return json(res, 400, { error: "Endereço inválido" });

  const ip = clientIp(req);
  const lim = await rateLimit(`diagnose:ip:${ip}`, 12, 60 * 60 * 1000);
  if (!lim.ok) return json(res, 429, { error: `Muitas análises seguidas. Tente de novo em ${Math.ceil(lim.retryAfterSec / 60)} min.` });

  // Só Instagram (ou link na bio): o diagnóstico é que falta um site
  if (/(^|\.)(instagram\.com|linktr\.ee|facebook\.com|wa\.me)$/i.test(url.hostname)) {
    return json(res, 200, { url: url.href, socialOnly: true, score: 15, checks: [] as DiagCheck[] });
  }

  const started = Date.now();
  let page;
  try {
    page = await safeFetch(url.href, { maxBytes: 2_500_000, timeoutMs: 10_000, userAgent: UA });
  } catch (e) {
    if (e instanceof FetchBlocked) return json(res, 400, { error: "Esse endereço não pode ser analisado." });
    // Tenta sem https (site antigo)
    try {
      const http = new URL(url.href);
      http.protocol = "http:";
      page = await safeFetch(http.href, { maxBytes: 2_500_000, timeoutMs: 10_000, userAgent: UA });
    } catch {
      return json(res, 200, { url: url.href, offline: true, score: 0, checks: [] as DiagCheck[] });
    }
  }
  const ms = Date.now() - started;
  if (page.status >= 400) return json(res, 200, { url: page.url, offline: true, status: page.status, score: 0, checks: [] as DiagCheck[] });

  const { title, score, checks } = analyzeHtml(page.body.toString("utf8"), page.url, ms, page.body.length);
  return json(res, 200, { url: page.url, title, score, checks });
}
