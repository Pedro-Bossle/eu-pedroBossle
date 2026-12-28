import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json } from "../../_lib/auth.js";
import { withDb } from "../../_lib/db.js";
import { mapTheme, mergeWithDefaults } from "../../_lib/siteThemes.js";
import { cacheGet, cacheSet, CACHE_KEYS } from "../../_lib/runtimeCache.js";
import { DEFAULT_SEASONS, pickSeason, toPublic, todayInBrazil, type SeasonTheme } from "../../../src/lib/seasonal/schedule.js";

/** Tema sazonal no ar hoje (público, cache curto na CDN). */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });
  let list: SeasonTheme[] = DEFAULT_SEASONS;
  try {
    // Cache compartilhado primeiro (o painel apaga quando um tema muda); só então o banco
    let saved = await cacheGet<SeasonTheme[]>(CACHE_KEYS.publicThemes);
    if (!saved) {
      saved = await withDb(async (db) => {
        const { rows } = await db.query(`SELECT * FROM public_site_themes()`);
        return rows.map((r) => mapTheme(r as Record<string, unknown>));
      });
      await cacheSet(CACHE_KEYS.publicThemes, saved, 7 * 24 * 60 * 60);
    }
    // O que está salvo vale (inclusive desligado); os nunca salvos seguem a agenda padrão.
    list = mergeWithDefaults(saved);
  } catch {
    // Sem tabela ainda (migration 025): agenda padrão
  }
  const today = todayInBrazil();
  const t = pickSeason(list, today);
  res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=3600");
  return json(res, 200, { theme: t ? toPublic(t, today) : null, today });
}
