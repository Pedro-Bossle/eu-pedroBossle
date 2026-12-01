/**
 * Documento de um modelo de site em edição.
 *
 * O "fonte" é um Document separado da prévia: os scripts dos modelos mexem no DOM
 * quando rodam (contadores, simuladores, textos do WhatsApp), então editar e exportar
 * a partir da prévia levaria esse estado para o arquivo final. Cada elemento do fonte
 * ganha um data-de; a prévia renderiza o mesmo HTML e as edições voltam pelo id.
 */

export const EDIT_ATTR = "data-de";
const VARS_ID = "de-vars";
const FONTS_ID = "de-fonts";
const EDITOR_STYLE_ID = "de-editor";
/** Pasta pública dos modelos (imagens relativas `img/...`). */
export const TEMPLATE_BASE = "/modelos-demo/";
/** WhatsApp de exemplo usado em todos os modelos. */
export const SAMPLE_WHATSAPP = "5554999999999";

export type CssVar = { name: string; value: string; kind: "color" | "font" };

const SKIP = new Set(["SCRIPT", "STYLE", "NOSCRIPT", "TEMPLATE"]);

export function parseHtml(html: string): Document {
  return new DOMParser().parseFromString(html, "text/html");
}

export function serialize(doc: Document): string {
  return `<!doctype html>\n${doc.documentElement.outerHTML}`;
}

/** Dá um id a cada elemento do corpo (menos dentro de <svg>, que é tratado inteiro). */
export function annotate(doc: Document): void {
  let n = 0;
  doc.querySelectorAll(`[${EDIT_ATTR}]`).forEach((el) => {
    n = Math.max(n, Number(el.getAttribute(EDIT_ATTR)) || 0);
  });
  const walk = (el: Element) => {
    if (SKIP.has(el.tagName)) return;
    if (!el.hasAttribute(EDIT_ATTR)) el.setAttribute(EDIT_ATTR, String(++n));
    if (el.tagName.toLowerCase() === "svg") return;
    for (const c of Array.from(el.children)) walk(c);
  };
  for (const c of Array.from(doc.body.children)) walk(c);
}

export const byId = (doc: Document, id: string) => doc.querySelector<HTMLElement>(`[${EDIT_ATTR}="${CSS.escape(id)}"]`);

/** Tem texto próprio (não só filhos)? É o que dá para editar direto na página. */
export function hasOwnText(el: Element): boolean {
  return Array.from(el.childNodes).some((c) => c.nodeType === 3 && (c.textContent ?? "").trim().length > 0);
}

// ---------- Variáveis de cor e fonte ----------

const COLOR = /^(#[0-9a-f]{3,8}|rgba?\(|hsla?\()/i;
const FONT_HINT = /["']|serif|sans|mono|system-ui|cursive/i;

/** Variáveis do :root do modelo (as originais; as trocas ficam em overrides). */
export function readVars(doc: Document): CssVar[] {
  const out: CssVar[] = [];
  const seen = new Set<string>();
  doc.querySelectorAll("style").forEach((st) => {
    if (st.id === VARS_ID || st.id === EDITOR_STYLE_ID) return;
    for (const block of (st.textContent ?? "").matchAll(/:root\s*\{([^}]*)\}/g)) {
      for (const m of block[1].matchAll(/--([\w-]+)\s*:\s*([^;]+)/g)) {
        const name = `--${m[1]}`;
        const value = m[2].trim();
        if (seen.has(name)) continue;
        const kind = COLOR.test(value) ? "color" : FONT_HINT.test(value) && !/clamp|calc|px|rem/.test(value) ? "font" : null;
        if (!kind) continue;
        seen.add(name);
        out.push({ name, value, kind });
      }
    }
  });
  return out;
}

/** Trocas de variável já salvas no documento (style#de-vars). */
export function readOverrides(doc: Document): Record<string, string> {
  const text = doc.getElementById(VARS_ID)?.textContent ?? "";
  const out: Record<string, string> = {};
  for (const m of text.matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) out[m[1]] = m[2].trim();
  return out;
}

/** Grava as trocas num <style> no fim do <head> (vence o :root original). */
export function writeOverrides(doc: Document, vars: Record<string, string>): void {
  let st = doc.getElementById(VARS_ID);
  const entries = Object.entries(vars);
  if (!entries.length) {
    st?.remove();
    return;
  }
  if (!st) {
    st = doc.createElement("style");
    st.id = VARS_ID;
    doc.head.appendChild(st);
  }
  st.textContent = `:root{${entries.map(([k, v]) => `${k}:${v};`).join("")}}`;
}

/** Fontes do Google escolhidas no editor (link#de-fonts). */
export function writeFontLink(doc: Document, families: string[]): void {
  let link = doc.getElementById(FONTS_ID) as HTMLLinkElement | null;
  const unique = [...new Set(families)].filter(Boolean);
  if (!unique.length) {
    link?.remove();
    return;
  }
  if (!link) {
    link = doc.createElement("link");
    link.id = FONTS_ID;
    link.rel = "stylesheet";
    doc.head.appendChild(link);
  }
  const q = unique.map((f) => `family=${encodeURIComponent(f).replace(/%20/g, "+")}:wght@400;500;600;700;800`).join("&");
  link.setAttribute("href", `https://fonts.googleapis.com/css2?${q}&display=swap`);
}

/** Primeira família de um valor de font-family. */
export const firstFamily = (value: string) => value.split(",")[0].trim().replace(/^["']|["']$/g, "");

export const fontStack = (family: string, fallback: string) => `"${family}",${fallback}`;

// ---------- Imagens ----------

export type ImageRef = { url: string; where: "img" | "css" };

/** Imagens do modelo: <img src> e url(...) em estilos (menos SVG embutido). */
export function readImages(doc: Document): ImageRef[] {
  const out = new Map<string, ImageRef>();
  doc.querySelectorAll("img[src]").forEach((img) => {
    const url = img.getAttribute("src") ?? "";
    if (url && !out.has(url)) out.set(url, { url, where: "img" });
  });
  const css = [
    ...Array.from(doc.querySelectorAll("style")).map((s) => s.textContent ?? ""),
    ...Array.from(doc.querySelectorAll("[style]")).map((e) => e.getAttribute("style") ?? ""),
  ].join("\n");
  for (const m of css.matchAll(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g)) {
    const url = m[2];
    if (url.startsWith("data:image/svg") || out.has(url)) continue;
    out.set(url, { url, where: "css" });
  }
  return [...out.values()];
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Troca uma imagem em todo lugar (src, srcset, estilos). Serve para o fonte e para a prévia. */
export function replaceUrl(doc: Document, from: string, to: string): void {
  const re = new RegExp(escapeRe(from), "g");
  doc.querySelectorAll("img").forEach((img) => {
    if (img.getAttribute("src") === from) {
      img.setAttribute("src", to);
      img.removeAttribute("srcset");
    }
  });
  doc.querySelectorAll("source[srcset]").forEach((s) => {
    if ((s.getAttribute("srcset") ?? "").includes(from)) s.remove();
  });
  doc.querySelectorAll("style").forEach((st) => {
    if ((st.textContent ?? "").includes(from)) st.textContent = (st.textContent ?? "").replace(re, to);
  });
  doc.querySelectorAll("[style]").forEach((el) => {
    const v = el.getAttribute("style") ?? "";
    if (v.includes(from)) el.setAttribute("style", v.replace(re, to));
  });
}

/** Lê um arquivo de imagem e reduz para no máximo `max` px (WebP), para o .html não ficar enorme. */
export async function imageToDataUrl(file: File, max = 1800): Promise<string> {
  if (file.type === "image/svg+xml" || file.type === "image/gif") {
    return new Promise((ok, fail) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.onerror = () => fail(r.error);
      r.readAsDataURL(file);
    });
  }
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, max / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  const webp = canvas.toDataURL("image/webp", 0.82);
  // Navegadores sem WebP no canvas devolvem PNG; nesse caso JPEG fica menor (sem transparência)
  return webp.startsWith("data:image/webp") ? webp : canvas.toDataURL(file.type === "image/png" ? "image/png" : "image/jpeg", 0.85);
}

// ---------- Localizar e substituir ----------

/** Substitui um texto em todo o modelo: textos, atributos, título e scripts. Devolve quantas trocas. */
export function replaceEverywhere(doc: Document, find: string, repl: string): number {
  if (!find) return 0;
  const re = new RegExp(escapeRe(find), "g");
  let count = 0;
  const swap = (s: string) => s.replace(re, () => (count++, repl));
  const walker = doc.createTreeWalker(doc.documentElement, NodeFilter.SHOW_TEXT);
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    if (n.textContent?.includes(find)) n.textContent = swap(n.textContent);
  }
  doc.querySelectorAll("*").forEach((el) => {
    for (const a of Array.from(el.attributes)) {
      if (a.name === EDIT_ATTR || !a.value.includes(find)) continue;
      el.setAttribute(a.name, swap(a.value));
    }
  });
  return count;
}

// ---------- Prévia e exportação ----------

const EDITOR_CSS = `
html,body{overflow-x:clip!important}
[data-de-hover]{outline:2px dashed #2f8f6a!important;outline-offset:2px!important;cursor:pointer}
[data-de-sel]{outline:2px solid #2f8f6a!important;outline-offset:2px!important}
[contenteditable=true]{outline:2px solid #2f8f6a!important;outline-offset:2px!important;cursor:text}
`;

/** HTML da prévia: o fonte com <base> para achar as imagens e o estilo de seleção. */
export function previewHtml(doc: Document): string {
  const clone = doc.cloneNode(true) as Document;
  // Sem <base>: com ela, um link "#secao" apontaria para /modelos-demo/#secao e a
  // prévia sairia do modelo (abrindo o próprio painel dentro dela). As imagens
  // relativas ganham o endereço completo.
  const root = new URL(TEMPLATE_BASE, window.location.origin);
  for (const { url } of readImages(clone)) {
    if (!/^(data:|https?:|\/\/|blob:)/i.test(url)) replaceUrl(clone, url, new URL(url, root).href);
  }
  const st = clone.createElement("style");
  st.id = EDITOR_STYLE_ID;
  st.textContent = EDITOR_CSS;
  clone.head.appendChild(st);
  return serialize(clone);
}

async function toDataUrl(url: string): Promise<string | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return await new Promise((ok) => {
      const r = new FileReader();
      r.onload = () => ok(String(r.result));
      r.onerror = () => ok(null);
      r.readAsDataURL(blob);
    });
  } catch {
    return null;
  }
}

/**
 * HTML final para o cliente: sem marcações do editor, sem noindex e com as
 * imagens do modelo embutidas (um arquivo só, abre em qualquer lugar).
 */
export async function exportHtml(doc: Document): Promise<string> {
  const clone = doc.cloneNode(true) as Document;
  clone.querySelectorAll(`[${EDIT_ATTR}]`).forEach((el) => el.removeAttribute(EDIT_ATTR));
  clone.querySelectorAll("[contenteditable]").forEach((el) => el.removeAttribute("contenteditable"));
  clone.querySelectorAll("[data-de-lock]").forEach((el) => el.removeAttribute("data-de-lock"));
  clone.querySelector('meta[name="robots"]')?.remove();
  clone.getElementById(EDITOR_STYLE_ID)?.remove();

  for (const { url } of readImages(clone)) {
    if (/^(data:|https?:|\/\/)/.test(url)) continue;
    const data = await toDataUrl(new URL(url, new URL(TEMPLATE_BASE, window.location.origin)).href);
    if (data) replaceUrl(clone, url, data);
  }
  return serialize(clone);
}

export function slugify(s: string): string {
  return (
    s
      .normalize("NFD")
      .replace(/[̀-ͯ]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60) || "site"
  );
}
