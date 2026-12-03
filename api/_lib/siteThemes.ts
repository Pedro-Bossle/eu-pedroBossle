import type { PoolClient } from "@neondatabase/serverless";
import { geminiConfigured, geminiJson } from "./gemini.js";
import { DEFAULT_SEASONS, SEASON_NAMES, sanitizeSeason, type SeasonSlug, type SeasonTheme } from "../../src/lib/seasonal/schedule.js";

const day = (v: unknown) => (v instanceof Date ? v.toISOString().slice(0, 10) : String(v ?? "").slice(0, 10));

export function mapTheme(r: Record<string, unknown>): SeasonTheme {
  const slug = String(r.slug) as SeasonSlug;
  const t = sanitizeSeason({
    slug,
    startsOn: day(r.starts_on),
    endsOn: day(r.ends_on),
    yearly: r.yearly,
    enabled: r.enabled,
    priority: r.priority,
    effects: r.effects,
    bar: r.bar,
  });
  return t ?? { ...DEFAULT_SEASONS.find((d) => d.slug === slug)!, name: SEASON_NAMES[slug] };
}

/** Lista do banco completada com os temas que ainda não foram salvos (agenda padrão). */
export function mergeWithDefaults(saved: SeasonTheme[]): SeasonTheme[] {
  return DEFAULT_SEASONS.map((d) => saved.find((s) => s.slug === d.slug) ?? d);
}

export async function upsertTheme(db: PoolClient, t: SeasonTheme) {
  const { rows } = await db.query(
    `INSERT INTO site_themes (slug, starts_on, ends_on, yearly, enabled, priority, effects, bar, updated_at)
     VALUES ($1, $2::date, $3::date, $4, $5, $6, $7, $8::jsonb, now())
     ON CONFLICT (slug) DO UPDATE SET starts_on = EXCLUDED.starts_on, ends_on = EXCLUDED.ends_on, yearly = EXCLUDED.yearly,
       enabled = EXCLUDED.enabled, priority = EXCLUDED.priority, effects = EXCLUDED.effects, bar = EXCLUDED.bar, updated_at = now()
     RETURNING *`,
    [t.slug, t.startsOn, t.endsOn, t.yearly, t.enabled, t.priority, t.effects, JSON.stringify(t.bar)],
  );
  return mapTheme(rows[0] as Record<string, unknown>);
}

/**
 * Traduz o texto e o botão da barra para inglês com o Gemini.
 * Curto, no tom do site (direto, amigável), sem inventar promessas nem datas novas.
 */
export async function translateBar(pt: { text: string; cta: string }): Promise<{ text: string; cta: string }> {
  if (!geminiConfigured()) throw new Error("Configure GEMINI_API_KEY na Vercel para traduzir automaticamente");
  const out = await geminiJson<{ text?: string; cta?: string }>({
    system:
      "You translate short website announcement bars from Brazilian Portuguese to natural, friendly US English for a web developer's business site. " +
      "Keep the same meaning, dates, numbers and offers; never add new claims. Dates like 19/12 become 'Dec 19'. " +
      "The bar text must stay under 140 characters; the button under 30 characters and should read as a short call to action. " +
      "If an input is empty, return an empty string for it.",
    parts: [{ text: JSON.stringify({ text: pt.text, button: pt.cta }) }],
    schema: {
      type: "object",
      properties: { text: { type: "string" }, cta: { type: "string" } },
      required: ["text", "cta"],
    },
    temperature: 0.2,
    timeoutMs: 20_000,
  });
  return {
    text: pt.text ? String(out.text ?? "").trim().slice(0, 140) : "",
    cta: pt.cta ? String(out.cta ?? "").trim().slice(0, 30) : "",
  };
}

/**
 * Traduz o inglês com o Gemini quando ele está vazio OU quando o português mudou
 * e o inglês ficou igual ao que estava salvo (ficaria desatualizado).
 * Inglês editado à mão junto com o português é respeitado.
 * Se o Gemini falhar, salva sem (o site só não mostra a barra em inglês).
 */
export async function fillEnglish(t: SeasonTheme, prev?: SeasonTheme | null): Promise<{ theme: SeasonTheme; translated: boolean; warning?: string }> {
  const stale = (pt: string, en: string, prevPt?: string, prevEn?: string) =>
    Boolean(pt) && (!en || (prevPt !== undefined && pt !== prevPt && en === prevEn));
  const needText = stale(t.bar.text.pt, t.bar.text.en, prev?.bar.text.pt, prev?.bar.text.en);
  const needCta = stale(t.bar.cta.pt, t.bar.cta.en, prev?.bar.cta.pt, prev?.bar.cta.en);
  if (!t.bar.enabled || (!needText && !needCta) || !geminiConfigured()) return { theme: t, translated: false };
  try {
    const en = await translateBar({ text: needText ? t.bar.text.pt : "", cta: needCta ? t.bar.cta.pt : "" });
    return {
      theme: {
        ...t,
        bar: {
          ...t.bar,
          text: { ...t.bar.text, en: needText ? en.text : t.bar.text.en },
          cta: { ...t.bar.cta, en: needCta ? en.cta : t.bar.cta.en },
        },
      },
      translated: true,
    };
  } catch (e) {
    return { theme: t, translated: false, warning: e instanceof Error ? e.message : "Falha ao traduzir" };
  }
}
