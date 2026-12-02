/** Projetos do carrossel do site: validação e formato de resposta (igual ao Project do site). */

export type SiteProject = {
  id: string;
  position: number;
  title: string;
  description: { pt: string; en: string };
  category: { pt: string[]; en: string[] };
  stack: string[];
  year: number;
  visibility: "public" | "private";
  featured: boolean;
  openSource: boolean;
  image: string;
  link: string;
  visual: { background: string; accent: string; text?: string };
  case?: unknown;
  hidden: boolean;
};

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);
const color = (v: unknown, fallback: string) => (/^#[0-9a-f]{3,8}$/i.test(String(v ?? "")) ? String(v) : fallback);
const list = (v: unknown, max = 12) =>
  (Array.isArray(v) ? v : String(v ?? "").split(","))
    .map((x) => str(x, 40))
    .filter(Boolean)
    .slice(0, max);

/** Imagem: chave de logo do site, data URL de imagem ou https. */
function image(v: unknown): string {
  const s = String(v ?? "").trim();
  if (/^[a-z0-9-]{1,40}$/.test(s)) return s;
  if (/^data:image\/(webp|png|jpe?g|svg\+xml|gif);base64,[A-Za-z0-9+/=]+$/.test(s) && s.length <= 900_000) return s;
  if (/^https:\/\/[^\s"'<>]{1,500}$/.test(s)) return s;
  return "";
}

function link(v: unknown): string {
  const s = str(v, 500);
  return /^https?:\/\/[^\s"'<>]+$/i.test(s) ? s : "";
}

export function sanitizeProject(b: Record<string, unknown>) {
  const d = (b.description ?? {}) as Record<string, unknown>;
  const c = (b.category ?? {}) as Record<string, unknown>;
  const vis = (b.visual ?? {}) as Record<string, unknown>;
  const year = Number(b.year);
  return {
    title: str(b.title, 120) || "Projeto sem nome",
    description: { pt: str(d.pt, 600), en: str(d.en, 600) },
    category: { pt: list(c.pt, 4), en: list(c.en, 4) },
    stack: list(b.stack),
    year: Number.isFinite(year) && year > 1990 && year < 2100 ? Math.round(year) : new Date().getFullYear(),
    visibility: b.visibility === "private" ? "private" : "public",
    featured: b.featured !== false,
    openSource: Boolean(b.openSource),
    image: image(b.image),
    link: link(b.link),
    visual: { background: color(vis.background, "#1f2937"), accent: color(vis.accent, "#38bdf8"), ...(vis.text ? { text: color(vis.text, "#ffffff") } : {}) },
    caseStudy: b.case && typeof b.case === "object" && JSON.stringify(b.case).length < 20_000 ? b.case : null,
    hidden: Boolean(b.hidden),
  };
}

export function mapProject(r: Record<string, unknown>): SiteProject {
  return {
    id: String(r.id),
    position: Number(r.position ?? 0),
    title: String(r.title ?? ""),
    description: (r.description as SiteProject["description"]) ?? { pt: "", en: "" },
    category: (r.category as SiteProject["category"]) ?? { pt: [], en: [] },
    stack: (r.stack as string[]) ?? [],
    year: Number(r.year ?? 0),
    visibility: r.visibility === "private" ? "private" : "public",
    featured: Boolean(r.featured),
    openSource: Boolean(r.open_source),
    image: String(r.image ?? ""),
    link: String(r.link ?? ""),
    visual: (r.visual as SiteProject["visual"]) ?? { background: "#1f2937", accent: "#38bdf8" },
    ...(r.case_study ? { case: r.case_study } : {}),
    hidden: Boolean(r.hidden),
  };
}
