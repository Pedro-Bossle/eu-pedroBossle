import type { PoolClient } from "@neondatabase/serverless";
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
