import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, readBody, requireSession } from "../../_lib/auth.js";
import { withAuth } from "../../_lib/db.js";
import { mapTheme, mergeWithDefaults, upsertTheme } from "../../_lib/siteThemes.js";
import { DEFAULT_SEASONS, sanitizeSeason, todayInBrazil } from "../../../src/lib/seasonal/schedule.js";

/**
 * Temas sazonais do site (painel).
 * GET → { themes, today, migrated }
 * POST { ...tema } → { theme }
 * DELETE ?slug= → { theme } (volta para a agenda padrão)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!(await requireSession(req, res))) return;
  try {
    if (req.method === "GET") {
      try {
        const saved = await withAuth(async (db) => (await db.query(`SELECT * FROM site_themes`)).rows.map((r) => mapTheme(r as Record<string, unknown>)));
        return json(res, 200, { themes: mergeWithDefaults(saved), today: todayInBrazil(), migrated: true });
      } catch {
        return json(res, 200, { themes: DEFAULT_SEASONS, today: todayInBrazil(), migrated: false });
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
    const body = readBody<Record<string, unknown>>(req);
    const t = body ? sanitizeSeason(body) : null;
    if (!t) return json(res, 400, { error: "Confira as datas: o fim precisa ser depois do começo" });
    const theme = await withAuth((db) => upsertTheme(db, t));
    return json(res, 200, { theme });
  } catch (error) {
    console.error(error);
    const msg = error instanceof Error && /site_themes/.test(error.message) ? "Rode a migration 025_site_themes.sql (npm run db:migrate)" : "Falha ao salvar o tema";
    return json(res, 500, { error: msg });
  }
}
