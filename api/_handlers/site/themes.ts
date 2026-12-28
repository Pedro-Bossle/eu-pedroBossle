import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, readBody, requireSession } from "../../_lib/auth.js";
import { withAuth } from "../../_lib/db.js";
import { fillEnglish, mapTheme, mergeWithDefaults, translateBar, upsertTheme } from "../../_lib/siteThemes.js";
import { geminiConfigured } from "../../_lib/gemini.js";
import { DEFAULT_SEASONS, sanitizeSeason, todayInBrazil } from "../../../src/lib/seasonal/schedule.js";
import { cacheDelete, CACHE_KEYS } from "../../_lib/runtimeCache.js";

/**
 * Temas sazonais do site (painel).
 * GET → { themes, today, migrated }
 * POST { ...tema } → { theme, translated, warning? } (inglês vazio é traduzido pelo Gemini)
 * POST ?action=translate { text, cta } → { text, cta } (em inglês)
 * DELETE ?slug= → { theme } (volta para a agenda padrão)
 */
async function handle(req: VercelRequest, res: VercelResponse) {
  if (!(await requireSession(req, res))) return;
  try {
    if (req.method === "GET") {
      try {
        const saved = await withAuth(async (db) => (await db.query(`SELECT * FROM site_themes`)).rows.map((r) => mapTheme(r as Record<string, unknown>)));
        return json(res, 200, { themes: mergeWithDefaults(saved), today: todayInBrazil(), migrated: true, gemini: geminiConfigured() });
      } catch {
        return json(res, 200, { themes: DEFAULT_SEASONS, today: todayInBrazil(), migrated: false, gemini: geminiConfigured() });
      }
    }

    if (req.method === "DELETE") {
      const slug = String(req.query.slug ?? "");
      const def = DEFAULT_SEASONS.find((d) => d.slug === slug);
      if (!def) return json(res, 400, { error: "Tema inválido" });
      await withAuth((db) => db.query(`DELETE FROM site_themes WHERE slug = $1`, [slug]));
      return json(res, 200, { theme: def });
    }

    if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });

    if (req.query.action === "translate") {
      const b = readBody<{ text?: unknown; cta?: unknown }>(req);
      const text = String(b?.text ?? "").trim().slice(0, 140);
      const cta = String(b?.cta ?? "").trim().slice(0, 30);
      if (!text && !cta) return json(res, 400, { error: "Escreva o texto em português primeiro" });
      try {
        return json(res, 200, await translateBar({ text, cta }));
      } catch (e) {
        return json(res, 502, { error: e instanceof Error ? e.message : "Falha ao traduzir" });
      }
    }

    const body = readBody<Record<string, unknown>>(req);
    const t = body ? sanitizeSeason(body) : null;
    if (!t) return json(res, 400, { error: "Confira as datas: o fim precisa ser depois do começo" });
    // O que estava valendo antes (banco ou agenda padrão), para saber se o português mudou
    const prev = await withAuth(async (db) => {
      const { rows } = await db.query(`SELECT * FROM site_themes WHERE slug = $1`, [t.slug]);
      return rows[0] ? mapTheme(rows[0] as Record<string, unknown>) : (DEFAULT_SEASONS.find((d) => d.slug === t.slug) ?? null);
    });
    const filled = await fillEnglish(t, prev);
    const theme = await withAuth((db) => upsertTheme(db, filled.theme));
    return json(res, 200, { theme, translated: filled.translated, ...(filled.warning ? { warning: filled.warning } : {}) });
  } catch (error) {
    console.error(error);
    const msg = error instanceof Error && /site_themes/.test(error.message) ? "Rode a migration 025_site_themes.sql (npm run db:migrate)" : "Falha ao salvar o tema";
    return json(res, 500, { error: msg });
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handle(req, res);
  // Mudou algo no painel: o site público lê de novo do banco na próxima visita
  if (req.method !== "GET") await cacheDelete(CACHE_KEYS.publicThemes);
}
