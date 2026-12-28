import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json } from "../../_lib/auth.js";
import { withDb } from "../../_lib/db.js";
import { mapProject } from "../../_lib/siteProject.js";
import { cacheGet, cacheSet, CACHE_KEYS } from "../../_lib/runtimeCache.js";

/** Projetos visíveis do carrossel do site (público; cache compartilhado + CDN para não acordar o banco). */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return json(res, 405, { error: "Method not allowed" });
  // Cache compartilhado primeiro: cada visita (e cada robô) acordaria o Neon.
  // O painel apaga esta chave quando os projetos mudam.
  const cached = await cacheGet<unknown[]>(CACHE_KEYS.publicProjects);
  if (cached) {
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
    return json(res, 200, { projects: cached });
  }
  try {
    const projects = await withDb(async (db) => {
      const { rows } = await db.query(`SELECT * FROM public_site_projects()`);
      return rows.map((r) => {
        const p = mapProject(r as Record<string, unknown>);
        // O site não precisa saber da ordem/visibilidade interna
        return { ...p, position: undefined, hidden: undefined };
      });
    });
    await cacheSet(CACHE_KEYS.publicProjects, projects, 7 * 24 * 60 * 60);
    res.setHeader("Cache-Control", "public, s-maxage=300, stale-while-revalidate=86400");
    return json(res, 200, { projects });
  } catch (error) {
    console.error(error);
    // Sem tabela ainda: o site usa os projetos embutidos
    return json(res, 200, { projects: [] });
  }
}
