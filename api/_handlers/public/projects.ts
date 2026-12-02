import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json } from "../../_lib/auth.js";
import { withDb } from "../../_lib/db.js";
import { mapProject } from "../../_lib/siteProject.js";

/** Projetos visíveis do carrossel do site (público, com cache curto na CDN). */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });
  try {
    const projects = await withDb(async (db) => {
      const { rows } = await db.query(`SELECT * FROM public_site_projects()`);
      return rows.map((r) => {
        const p = mapProject(r as Record<string, unknown>);
        // O site não precisa saber da ordem/visibilidade interna
        return { ...p, position: undefined, hidden: undefined };
      });
    });
    res.setHeader("Cache-Control", "public, s-maxage=60, stale-while-revalidate=600");
    return json(res, 200, { projects });
  } catch (error) {
    console.error(error);
    // Sem tabela ainda: o site usa os projetos embutidos
    return json(res, 200, { projects: [] });
  }
}
