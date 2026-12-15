import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, readBody, requireSession } from "../../_lib/auth.js";
import { KIT_SCHEMA, KIT_SYSTEM, analyzeCss, cleanAiKit, extractHtml, googleFontsAmong, type AiKit, type Extracted } from "../../_lib/brandKit.js";
import { geminiConfigured, geminiJson } from "../../_lib/gemini.js";
import { clientIp, rateLimit } from "../../_lib/rateLimit.js";
import { IG_BLOCKED, instagramUser, readInstagram } from "../../_lib/instagramProfile.js";
import { FetchBlocked, safeFetch } from "../../_lib/safeFetch.js";

const IMAGE = /^data:(image\/(?:png|jpeg|webp));base64,([a-z0-9+/=]+)$/i;

/** Baixa o logo encontrado e devolve como data URL (só imagem, até `max` bytes). */
async function fetchLogo(url: string, max = 400_000): Promise<string> {
  if (!url) return "";
  try {
    const r = await safeFetch(url, { maxBytes: max, accept: "image/*" });
    const type = r.contentType.split(";")[0].trim().toLowerCase();
    if (r.status !== 200 || !/^image\/(png|jpeg|webp|gif|svg\+xml)$/.test(type) || r.body.length >= max) return "";
    return `data:${type};base64,${r.body.toString("base64")}`;
  } catch {
    return "";
  }
}

/** Quais destes nomes existem no Google Fonts. */
const onGoogle = (names: string[]) =>
  googleFontsAmong(names, (url) => safeFetch(url, { maxBytes: 4000, accept: "text/css", timeoutMs: 4000 }));

/** Fonte sugerida pelo Gemini que não existe no Google Fonts vira a da leitura do site (ou nada). */
async function checkAiFonts(kit: ReturnType<typeof cleanAiKit>, fallback: { display: string; text: string }) {
  const ok = await onGoogle([kit.fonts.display, kit.fonts.text]);
  return {
    ...kit,
    fonts: {
      display: ok.includes(kit.fonts.display) ? kit.fonts.display : fallback.display,
      text: ok.includes(kit.fonts.text) ? kit.fonts.text : fallback.text,
    },
  };
}

/**
 * POST { url } ou { image: dataUrl } → leitura de cores/fontes e, com GEMINI_API_KEY,
 * um kit de marca sugerido. Sem a chave, devolve só a leitura (o painel monta o kit).
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const started = Date.now();
  if (!(await requireSession(req, res))) return;
  if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
  const limit = await rateLimit(`kit-analyze:${clientIp(req)}`, 20, 10 * 60_000);
  if (!limit.ok) return json(res, 429, { error: "Muitas análises seguidas; espere alguns minutos" });

  const body = readBody<{ url?: string; image?: string }>(req);
  const ai = geminiConfigured();

  try {
    // ---------- Print ----------
    if (body?.image) {
      const m = String(body.image).match(IMAGE);
      if (!m || m[2].length > 6_000_000) return json(res, 400, { error: "Envie uma imagem PNG, JPEG ou WebP de até 4 MB" });
      if (!ai) return json(res, 200, { aiConfigured: false, ai: null, extracted: null, logo: "" });
      try {
        const kit = await geminiJson<Partial<AiKit>>({
          system: KIT_SYSTEM,
          schema: KIT_SCHEMA,
          timeoutMs: Math.max(8000, 54_000 - (Date.now() - started)),
          parts: [
            { text: "Monte o kit de marca a partir deste print de tela (site, rede social ou material da marca)." },
            { inlineData: { mimeType: m[1].toLowerCase(), data: m[2] } },
          ],
        });
        return json(res, 200, { aiConfigured: true, ai: await checkAiFonts(cleanAiKit(kit), { display: "", text: "" }), extracted: null, logo: "" });
      } catch (e) {
        return json(res, 200, { aiConfigured: true, ai: null, aiError: e instanceof Error ? e.message : "Falha no Gemini", extracted: null, logo: "" });
      }
    }

    // ---------- Instagram ----------
    let raw = String(body?.url ?? "").trim();
    if (!raw) return json(res, 400, { error: "Informe o endereço do site ou envie um print" });
    const igUser = instagramUser(raw);
    if (!igUser && /(^|\.|\/)instagram\.com/i.test(raw)) {
      return json(res, 400, { error: "Use o link do perfil (instagram.com/nome) ou @nome, não o de um post." });
    }
    if (igUser) {
      let ig: Awaited<ReturnType<typeof readInstagram>> = null;
      try {
        ig = await readInstagram(igUser);
      } catch (e) {
        if (e instanceof FetchBlocked) return json(res, 400, { error: e.message });
      }
      if (!ig) return json(res, 400, { error: IG_BLOCKED });
      const logo = await fetchLogo(ig.image, 1_000_000);
      if (!logo) return json(res, 400, { error: IG_BLOCKED });
      const extracted: Extracted = {
        url: ig.url,
        title: ig.title,
        description: ig.description,
        themeColor: "",
        headings: [],
        colors: [],
        namedColors: [],
        fonts: [],
        displayFont: "",
        textFont: "",
        googleFonts: [],
        logoUrl: ig.image,
        stylesheets: [],
      };
      if (!ai) return json(res, 200, { aiConfigured: false, ai: null, extracted, logo, source: "instagram" });
      try {
        const kit = await geminiJson<Partial<AiKit>>({
          system: KIT_SYSTEM,
          schema: KIT_SCHEMA,
          timeoutMs: Math.max(8000, 54_000 - (Date.now() - started)),
          parts: [
            { text: `Perfil do Instagram @${igUser}. Nome: ${ig.title}. Bio: ${ig.description}\nA imagem é a foto do perfil (normalmente o logo). Monte o kit a partir dela; as fontes não aparecem, então escolha no Google Fonts as que combinam com o estilo do logo.` },
            ...(logo.startsWith("data:image/svg") || logo.startsWith("data:image/gif")
              ? []
              : [{ inlineData: { mimeType: logo.slice(5, logo.indexOf(";")), data: logo.slice(logo.indexOf(",") + 1) } }]),
          ],
        });
        return json(res, 200, { aiConfigured: true, ai: await checkAiFonts(cleanAiKit(kit), { display: "", text: "" }), extracted, logo, source: "instagram" });
      } catch (e) {
        return json(res, 200, { aiConfigured: true, ai: null, aiError: e instanceof Error ? e.message : "Falha no Gemini", extracted, logo, source: "instagram" });
      }
    }

    // ---------- Site ----------
    if (!/^https?:\/\//i.test(raw)) raw = `https://${raw}`;
    let page;
    try {
      page = await safeFetch(raw, { maxBytes: 1_500_000 });
    } catch (e) {
      if (e instanceof FetchBlocked) return json(res, 400, { error: e.message });
      return json(res, 400, { error: "Não consegui abrir esse site. Confira o endereço ou envie um print." });
    }
    if (page.status >= 400) return json(res, 400, { error: `O site respondeu ${page.status}. Tente enviar um print.` });
    if (!/html/i.test(page.contentType)) return json(res, 400, { error: "Esse endereço não é uma página HTML" });

    const html = page.body.toString("utf8");
    const base = extractHtml(html, page.url);
    let css = base.css;
    for (const href of base.stylesheets.slice(0, 4)) {
      try {
        const r = await safeFetch(href, { maxBytes: 600_000, accept: "text/css,*/*;q=0.1", timeoutMs: 6000 });
        if (r.status === 200) css += `\n${r.body.toString("utf8")}`;
      } catch {
        /* folha de estilo inacessível: segue com o que tem */
      }
    }
    const extracted: Extracted = { ...base, ...analyzeCss(css, base.fontLinks) };
    delete (extracted as Partial<typeof base>).css;
    delete (extracted as Partial<typeof base>).fontLinks;
    extracted.googleFonts = await onGoogle([extracted.displayFont, extracted.textFont, ...extracted.fonts]);
    const siteFonts = {
      display: extracted.googleFonts.includes(extracted.displayFont) ? extracted.displayFont : "",
      text: extracted.googleFonts.includes(extracted.textFont) ? extracted.textFont : "",
    };
    const logo = await fetchLogo(extracted.logoUrl);

    if (!ai) return json(res, 200, { aiConfigured: false, ai: null, extracted, logo });
    try {
      const kit = await geminiJson<Partial<AiKit>>({
        system: KIT_SYSTEM,
        schema: KIT_SCHEMA,
        timeoutMs: Math.max(8000, 54_000 - (Date.now() - started)),
        parts: [
          {
            text: `Leitura do site (JSON). Cores com contagem de uso no CSS; namedColors são variáveis CSS com nome.\n${JSON.stringify({
              url: extracted.url,
              title: extracted.title,
              description: extracted.description,
              themeColor: extracted.themeColor,
              headings: extracted.headings,
              colors: extracted.colors,
              namedColors: extracted.namedColors,
              fonts: extracted.fonts,
              displayFont: extracted.displayFont,
              textFont: extracted.textFont,
              googleFonts: extracted.googleFonts,
            })}`,
          },
          ...(logo && !logo.startsWith("data:image/svg") && !logo.startsWith("data:image/gif")
            ? [{ text: "Logo do site (use as cores dele como referência principal da marca):" }, { inlineData: { mimeType: logo.slice(5, logo.indexOf(";")), data: logo.slice(logo.indexOf(",") + 1) } }]
            : []),
        ],
      });
      return json(res, 200, { aiConfigured: true, ai: await checkAiFonts(cleanAiKit(kit), siteFonts), extracted, logo });
    } catch (e) {
      return json(res, 200, { aiConfigured: true, ai: null, aiError: e instanceof Error ? e.message : "Falha no Gemini", extracted, logo });
    }
  } catch (error) {
    console.error(error);
    return json(res, 500, { error: "Falha ao analisar" });
  }
}
