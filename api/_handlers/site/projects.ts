import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, readBody, requireSession } from "../../_lib/auth.js";
import { withAuth } from "../../_lib/db.js";
import { mapProject, sanitizeProject } from "../../_lib/siteProject.js";
import { cacheDelete, CACHE_KEYS } from "../../_lib/runtimeCache.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Projetos do carrossel do site (painel).
 * GET → { projects }
 * POST { ...projeto } → { project } (cria ou atualiza pelo id)
 * POST ?action=import { projects: [...] } → { projects } (só com a tabela vazia)
 * PUT { ids: [...] } → { ok } (nova ordem)
 * DELETE ?id= → { ok }
 */
async function handle(req: VercelRequest, res: VercelResponse) {
  if (!(await requireSession(req, res))) return;
  const list = (db: Parameters<Parameters<typeof withAuth>[0]>[0]) =>
    db.query(`SELECT * FROM site_projects ORDER BY position, created_at`).then((r) => r.rows.map((x) => mapProject(x as Record<string, unknown>)));

  try {
    if (req.method === "GET") return json(res, 200, { projects: await withAuth(list) });

    if (req.method === "DELETE") {
      const id = String(req.query.id ?? "");
      if (!UUID.test(id)) return json(res, 400, { error: "id inválido" });
      await withAuth((db) => db.query(`DELETE FROM site_projects WHERE id = $1`, [id]));
      return json(res, 200, { ok: true });
    }

    if (req.method === "PUT") {
      const body = readBody<{ ids?: unknown }>(req);
      const ids = Array.isArray(body?.ids) ? body!.ids.map(String).filter((x) => UUID.test(x)).slice(0, 200) : [];
      if (!ids.length) return json(res, 400, { error: "Ordem inválida" });
      await withAuth((db) => db.query(`UPDATE site_projects p SET position = o.n - 1, updated_at = now() FROM unnest($1::uuid[]) WITH ORDINALITY AS o(id, n) WHERE p.id = o.id`, [ids]));
      return json(res, 200, { ok: true });
    }

    if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });

    if (req.query.action === "import") {
      const body = readBody<{ projects?: unknown }>(req);
      const items = Array.isArray(body?.projects) ? body!.projects.slice(0, 60) : [];
      if (!items.length) return json(res, 400, { error: "Nada para importar" });
      const projects = await withAuth(async (db) => {
        const { rows } = await db.query(`SELECT count(*)::int AS n FROM site_projects`);
        if (rows[0].n > 0) return null;
        for (const [i, raw] of items.entries()) {
          const p = sanitizeProject(raw as Record<string, unknown>);
          await db.query(
            `INSERT INTO site_projects (position, title, description, category, stack, year, visibility, featured, open_source, image, link, visual, case_study, hidden)
             VALUES ($1,$2,$3::jsonb,$4::jsonb,$5::jsonb,$6,$7,$8,$9,$10,$11,$12::jsonb,$13::jsonb,$14)`,
            [i, p.title, JSON.stringify(p.description), JSON.stringify(p.category), JSON.stringify(p.stack), p.year, p.visibility, p.featured, p.openSource, p.image, p.link, JSON.stringify(p.visual), p.caseStudy ? JSON.stringify(p.caseStudy) : null, p.hidden],
          );
        }
        return list(db);
      });
      if (!projects) return json(res, 409, { error: "Já existem projetos cadastrados" });
      return json(res, 201, { projects });
    }

    const body = readBody<Record<string, unknown>>(req);
    if (!body) return json(res, 400, { error: "JSON inválido" });
    const p = sanitizeProject(body);
    const id = typeof body.id === "string" && UUID.test(body.id) ? body.id : null;
    const project = await withAuth(async (db) => {
      const params = [p.title, JSON.stringify(p.description), JSON.stringify(p.category), JSON.stringify(p.stack), p.year, p.visibility, p.featured, p.openSource, p.image, p.link, JSON.stringify(p.visual), p.caseStudy ? JSON.stringify(p.caseStudy) : null, p.hidden];
      const { rows } = id
        ? await db.query(
            `UPDATE site_projects SET title=$2, description=$3::jsonb, category=$4::jsonb, stack=$5::jsonb, year=$6, visibility=$7,
               featured=$8, open_source=$9, image=$10, link=$11, visual=$12::jsonb, case_study=$13::jsonb, hidden=$14, updated_at=now()
             WHERE id=$1 RETURNING *`,
            [id, ...params],
          )
        : await db.query(
            `INSERT INTO site_projects (position, title, description, category, stack, year, visibility, featured, open_source, image, link, visual, case_study, hidden)
             VALUES ((SELECT coalesce(max(position), -1) + 1 FROM site_projects),$1,$2::jsonb,$3::jsonb,$4::jsonb,$5,$6,$7,$8,$9,$10,$11::jsonb,$12::jsonb,$13) RETURNING *`,
            params,
          );
      return rows[0] ? mapProject(rows[0] as Record<string, unknown>) : null;
    });
    if (!project) return json(res, 404, { error: "Projeto não encontrado" });
    return json(res, id ? 200 : 201, { project });
  } catch (error) {
    console.error(error);
    const msg = error instanceof Error && /site_projects/.test(error.message) ? "Rode a migration 024_site_projects.sql" : "Falha ao salvar o projeto";
    return json(res, 500, { error: msg });
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  await handle(req, res);
  // Mudou algo no painel: o site público lê de novo do banco na próxima visita
  if (req.method !== "GET") await cacheDelete(CACHE_KEYS.publicProjects);
}
