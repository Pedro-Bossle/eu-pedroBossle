/**
 * Kits de marca no editor: utilidades de cor, montagem de kit a partir de uma
 * paleta (sem IA), leitura de cores de um print e aplicação do kit num modelo.
 *
 * Cada modelo dá nomes diferentes às variáveis (--ground, --bg, --paper…), então
 * a aplicação descobre o papel de cada uma: fundo e texto pelo <body>, cores
 * fortes pela saturação e neutros pela posição entre o fundo e o texto.
 */
import type { KitColors } from "../../../types/orcamentos";
import { firstFamily, fontStack, readOverrides, serialize, type CssVar } from "./templateDoc";

export const ROLE_LABEL: Record<keyof KitColors, string> = {
  background: "Fundo",
  surface: "Cartões",
  text: "Texto",
  muted: "Texto secundário",
  primary: "Principal",
  secondary: "Secundária",
  accent: "Destaque",
};
export const ROLES = Object.keys(ROLE_LABEL) as (keyof KitColors)[];

// ---------- Cor ----------

type RGB = [number, number, number];

export function parseColor(v: string): { rgb: RGB; alpha: number } | null {
  const s = v.trim().toLowerCase();
  let m = s.match(/^#([0-9a-f]{3,8})$/);
  if (m) {
    let h = m[1];
    if (h.length === 3 || h.length === 4) h = h.replace(/./g, (c) => c + c);
    const n = (i: number) => parseInt(h.slice(i, i + 2), 16);
    return { rgb: [n(0), n(2), n(4)], alpha: h.length === 8 ? n(6) / 255 : 1 };
  }
  m = s.match(/^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/);
  if (m) {
    const a = m[4] ? (m[4].endsWith("%") ? parseFloat(m[4]) / 100 : parseFloat(m[4])) : 1;
    return { rgb: [Number(m[1]), Number(m[2]), Number(m[3])], alpha: a };
  }
  return null;
}

export const toHex = ([r, g, b]: RGB) => `#${[r, g, b].map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, "0")).join("")}`;

const withAlpha = (rgb: RGB, a: number) => (a >= 0.999 ? toHex(rgb) : `rgba(${rgb.map(Math.round).join(",")},${+a.toFixed(3)})`);

export function luminance([r, g, b]: RGB): number {
  const f = (c: number) => {
    const x = c / 255;
    return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

export const contrast = (a: RGB, b: RGB) => {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};

export function saturation([r, g, b]: RGB): number {
  const max = Math.max(r, g, b) / 255;
  const min = Math.min(r, g, b) / 255;
  const l = (max + min) / 2;
  if (max === min) return 0;
  return (max - min) / (1 - Math.abs(2 * l - 1));
}

export const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const rgbOf = (hex: string): RGB => parseColor(hex)?.rgb ?? [0, 0, 0];

/** Preto ou branco, o que tiver mais contraste sobre a cor. */
export const inkOn = (hex: string) => (contrast(rgbOf(hex), [255, 255, 255]) >= contrast(rgbOf(hex), [17, 17, 17]) ? "#ffffff" : "#111111");

// ---------- Paleta → kit (sem IA) ----------

/** Monta um kit a partir de cores com peso (mais usadas primeiro). */
export function paletteToKit(palette: { hex: string; count: number }[], themeColor = ""): KitColors {
  const list = palette.map((p) => ({ ...p, rgb: rgbOf(p.hex) })).filter((p) => parseColor(p.hex));
  if (!list.length) list.push({ hex: "#ffffff", count: 1, rgb: [255, 255, 255] });
  const bg = list[0];
  const text = [...list].sort((a, b) => contrast(b.rgb, bg.rgb) - contrast(a.rgb, bg.rgb))[0];
  const textRgb: RGB = contrast(text.rgb, bg.rgb) >= 4.5 ? text.rgb : luminance(bg.rgb) > 0.4 ? [20, 20, 20] : [245, 245, 245];
  const chroma = list
    .filter((p) => saturation(p.rgb) > 0.3 && luminance(p.rgb) > 0.02 && luminance(p.rgb) < 0.9)
    .sort((a, b) => b.count * (0.5 + saturation(b.rgb)) - a.count * (0.5 + saturation(a.rgb)));
  const theme = parseColor(themeColor)?.rgb;
  const primary = theme && saturation(theme) > 0.25 ? theme : (chroma[0]?.rgb ?? mix(textRgb, bg.rgb, 0.2));
  const different = (c: { rgb: RGB }) => contrast(c.rgb, primary) > 1.4;
  const secondary = chroma.find(different)?.rgb ?? mix(primary, textRgb, 0.45);
  const accent = chroma.find((c) => different(c) && contrast(c.rgb, secondary) > 1.4)?.rgb ?? mix(primary, bg.rgb, 0.35);
  return {
    background: toHex(bg.rgb),
    surface: toHex(mix(bg.rgb, textRgb, 0.06)),
    text: toHex(textRgb),
    muted: toHex(mix(textRgb, bg.rgb, 0.4)),
    primary: toHex(primary),
    secondary: toHex(secondary),
    accent: toHex(accent),
  };
}

/** Cores dominantes de uma imagem (quantização simples num canvas pequeno). */
export async function imagePalette(file: Blob): Promise<{ hex: string; count: number }[]> {
  const bmp = await createImageBitmap(file);
  const w = 120;
  const h = Math.max(1, Math.round((bmp.height / bmp.width) * w));
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, w, h);
  const data = ctx.getImageData(0, 0, w, h).data;
  const buckets = new Map<string, { sum: [number, number, number]; n: number }>();
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 200) continue;
    const key = `${data[i] >> 4},${data[i + 1] >> 4},${data[i + 2] >> 4}`;
    const b = buckets.get(key) ?? { sum: [0, 0, 0], n: 0 };
    b.sum[0] += data[i];
    b.sum[1] += data[i + 1];
    b.sum[2] += data[i + 2];
    b.n += 1;
    buckets.set(key, b);
  }
  const raw = [...buckets.values()].map((b) => ({ rgb: b.sum.map((v) => v / b.n) as RGB, count: b.n })).sort((a, b) => b.count - a.count);
  // Junta tons muito parecidos
  const out: { rgb: RGB; count: number }[] = [];
  for (const c2 of raw) {
    const near = out.find((o) => contrast(o.rgb, c2.rgb) < 1.12 && Math.abs(saturation(o.rgb) - saturation(c2.rgb)) < 0.15);
    if (near) near.count += c2.count;
    else if (out.length < 16) out.push({ ...c2 });
  }
  return out.sort((a, b) => b.count - a.count).map((o) => ({ hex: toHex(o.rgb), count: o.count }));
}

// ---------- Kit → modelo ----------

/** Variável usada no fundo e no texto do <body> do modelo. */
function bodyVars(doc: Document): { bg?: string; fg?: string } {
  const css = Array.from(doc.querySelectorAll("style"))
    .map((s) => s.textContent ?? "")
    .join("\n");
  const body = css.match(/(?:^|[}\s,])body\s*\{([^}]*)\}/)?.[1] ?? "";
  return {
    bg: body.match(/background(?:-color)?\s*:\s*var\((--[\w-]+)\)/)?.[1],
    fg: body.match(/(?:^|;|\s)color\s*:\s*var\((--[\w-]+)\)/)?.[1],
  };
}

/** Papel de cada variável de cor do modelo. */
export function classifyVars(doc: Document, vars: CssVar[]) {
  const colors = vars.filter((v) => v.kind === "color").map((v) => ({ ...v, parsed: parseColor(v.value) })).filter((v) => v.parsed);
  const { bg, fg } = bodyVars(doc);
  const bgVar = colors.find((v) => v.name === bg) ?? [...colors].sort((a, b) => saturation(a.parsed!.rgb) - saturation(b.parsed!.rgb))[0];
  const fgVar =
    colors.find((v) => v.name === fg) ??
    [...colors].filter((v) => v !== bgVar).sort((a, b) => contrast(b.parsed!.rgb, bgVar!.parsed!.rgb) - contrast(a.parsed!.rgb, bgVar!.parsed!.rgb))[0];
  const chroma = colors
    .filter((v) => v !== bgVar && v !== fgVar && !/^--on[-_]/.test(v.name) && saturation(v.parsed!.rgb) > 0.35 && luminance(v.parsed!.rgb) > 0.02 && luminance(v.parsed!.rgb) < 0.92)
    .sort((a, b) => {
      const score = (x: typeof a) => saturation(x.parsed!.rgb) * (1 - Math.abs(luminance(x.parsed!.rgb) - 0.3));
      return score(b) - score(a);
    });
  return { colors, bgVar, fgVar, chroma };
}

/** Converte o kit nas trocas de variável do modelo (mantém a transparência original). */
export function kitOverrides(doc: Document, vars: CssVar[], kit: Partial<KitColors>, fonts?: { display?: string; text?: string }) {
  const { colors, bgVar, fgVar, chroma } = classifyVars(doc, vars);
  const k = (r: keyof KitColors, fallback: string) => rgbOf(kit[r] || fallback);
  const bg = k("background", "#ffffff");
  const text = k("text", luminance(bg) > 0.4 ? "#141414" : "#f5f5f5");
  const surface = kit.surface ? rgbOf(kit.surface) : mix(bg, text, 0.06);
  const muted = kit.muted ? rgbOf(kit.muted) : mix(text, bg, 0.4);
  const brand = [kit.primary, kit.secondary, kit.accent].filter(Boolean).map((c) => rgbOf(c!));
  if (!brand.length) brand.push(mix(text, bg, 0.2));

  // Variáveis do construtor (--b-bg, --b-primary…): papel pelo nome, sem adivinhar
  const ROLE_OF: Record<string, RGB> = { "--b-bg": bg, "--b-surface": surface, "--b-text": text, "--b-muted": muted };
  brand.forEach((c, i) => (ROLE_OF[["--b-primary", "--b-secondary", "--b-accent"][i]] = c));
  if (!ROLE_OF["--b-secondary"]) ROLE_OF["--b-secondary"] = brand[0];
  if (!ROLE_OF["--b-accent"]) ROLE_OF["--b-accent"] = ROLE_OF["--b-secondary"];
  ROLE_OF["--b-on-primary"] = rgbOf(inkOn(toHex(ROLE_OF["--b-primary"] ?? brand[0])));
  ROLE_OF["--b-line"] = mix(bg, text, 0.14);

  const oBg = bgVar?.parsed?.rgb ?? [255, 255, 255];
  const oFg = fgVar?.parsed?.rgb ?? [0, 0, 0];
  const lBg = luminance(oBg as RGB);
  const lFg = luminance(oFg as RGB);
  const out: Record<string, string> = {};

  for (const v of colors) {
    const { rgb, alpha } = v.parsed!;
    let next: RGB;
    if (ROLE_OF[v.name]) next = ROLE_OF[v.name];
    else if (v === bgVar) next = bg;
    else if (v === fgVar) next = text;
    else if (chroma.includes(v)) next = brand[Math.min(chroma.indexOf(v), brand.length - 1)];
    else if (/^--on[-_]|[-_]ink$|contrast/.test(v.name) && saturation(rgb) < 0.35) {
      // Texto sobre a cor de destaque
      next = rgbOf(inkOn(toHex(brand[0])));
    } else {
      // Neutro: posição entre o fundo e o texto originais
      const t = lFg === lBg ? 0.5 : Math.max(0, Math.min(1, (luminance(rgb) - lBg) / (lFg - lBg)));
      next = t < 0.25 ? mix(bg, surface, t / 0.25) : t > 0.6 ? mix(muted, text, (t - 0.6) / 0.4) : mix(surface, muted, (t - 0.25) / 0.35);
    }
    out[v.name] = withAlpha(next, alpha);
  }

  // Fontes: a de títulos vai para a variável "de exibição"; a de texto, para a de corpo.
  const fontVars = vars.filter((v) => v.kind === "font" && !/mono/i.test(v.name + v.value));
  const families: string[] = [];
  if (fonts && fontVars.length) {
    const isDisplay = (v: CssVar) => /disp|display|head|title|serif/i.test(v.name);
    const display = fontVars.find(isDisplay) ?? fontVars[0];
    const body = fontVars.find((v) => v !== display) ?? null;
    const set = (v: CssVar | null, fam?: string) => {
      if (!v || !fam) return;
      const fallback = /serif/i.test(v.value) && !/sans/i.test(v.value) ? "Georgia,serif" : "system-ui,sans-serif";
      out[v.name] = fontStack(fam, fallback);
      families.push(fam);
    };
    set(display, fonts.display || fonts.text);
    set(body, fonts.text || fonts.display);
  }
  return { overrides: out, families };
}

/** Monta um kit com as cores e fontes atuais do site em edição. */
export function kitFromDoc(doc: Document, vars: CssVar[]): { colors: KitColors; fonts: { display: string; text: string } } {
  const over = readOverrides(doc);
  const current = vars.map((v) => ({ ...v, value: over[v.name] ?? v.value }));
  const { bgVar, fgVar, chroma, colors } = classifyVars(doc, current);
  const hex = (v?: { parsed: { rgb: RGB } | null }) => (v?.parsed ? toHex(v.parsed.rgb) : "");
  const bg = hex(bgVar) || "#ffffff";
  const text = hex(fgVar) || inkOn(bg);
  const neutrals = colors.filter((v) => v !== bgVar && v !== fgVar && !chroma.includes(v));
  const near = (target: RGB) => neutrals.sort((a, b) => contrast(a.parsed!.rgb, target) - contrast(b.parsed!.rgb, target))[0];
  const primary = hex(chroma[0]) || toHex(mix(rgbOf(text), rgbOf(bg), 0.2));
  const fontVars = current.filter((v) => v.kind === "font" && !/mono/i.test(v.name + v.value));
  const display = fontVars.find((v) => /disp|display|head|title|serif/i.test(v.name)) ?? fontVars[0];
  const body = fontVars.find((v) => v !== display) ?? display;
  return {
    colors: {
      background: bg,
      surface: hex(near(mix(rgbOf(bg), rgbOf(text), 0.06))) || toHex(mix(rgbOf(bg), rgbOf(text), 0.06)),
      text,
      muted: hex(near(mix(rgbOf(text), rgbOf(bg), 0.4))) || toHex(mix(rgbOf(text), rgbOf(bg), 0.4)),
      primary,
      secondary: hex(chroma[1]) || toHex(mix(rgbOf(primary), rgbOf(text), 0.45)),
      accent: hex(chroma[2]) || hex(chroma[1]) || toHex(mix(rgbOf(primary), rgbOf(bg), 0.35)),
    },
    fonts: { display: display ? firstFamily(display.value) : "", text: body ? firstFamily(body.value) : "" },
  };
}

/** Nome do negócio no modelo: o começo do <title> ("Navalha & Cia · Barbearia…"). */
export function templateBusinessName(doc: Document): string {
  const title = doc.title.split(/\s[·|–—-]\s/)[0]?.trim() ?? "";
  return title.length >= 3 && title.length <= 60 ? title : "";
}

/** Elemento do logo (marca no topo). */
export function findLogo(doc: Document): HTMLElement | null {
  return (
    doc.querySelector<HTMLElement>(`header [class*="brand"], header [class*="logo"], [class*="brand"], [class*="logo"]`) ??
    doc.querySelector<HTMLElement>("header a, nav a")
  );
}

export const docSize = (doc: Document) => serialize(doc).length;
