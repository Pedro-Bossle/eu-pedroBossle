import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json, readBody, requireSession } from "../../_lib/auth.js";
import { withAuth } from "../../_lib/db.js";
import { mapKit, sanitizeKit, type BrandKitInput } from "../../_lib/brandKit.js";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Kits de marca do editor de sites.
 * GET → { kits }   POST { ...kit } → { kit } (cria ou atualiza pelo id)   DELETE ?id= → { ok }
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!(await requireSession(req, res))) return;

  try {
    if (req.method === "GET") {
      const kits = await withAuth(async (db) => {
        const { rows } = await db.query(`SELECT * FROM site_brand_kits ORDER BY updated_at DESC LIMIT 200`);
        return rows.map((r) => mapKit(r as Record<string, unknown>));
      });
      return json(res, 200, { kits });
    }

    if (req.method === "DELETE") {
      const id = String(req.query.id ?? "");
      if (!UUID.test(id)) return json(res, 400, { error: "id inválido" });
      await withAuth((db) => db.query(`DELETE FROM site_brand_kits WHERE id = $1`, [id]));
      return json(res, 200, { ok: true });
    }

    if (req.method !== "POST") return json(res, 405, { error: "Method not allowed" });
    const body = readBody<BrandKitInput>(req);
    if (!body) return json(res, 400, { error: "JSON inválido" });
    const k = sanitizeKit(body);
    const id = body.id && UUID.test(body.id) ? body.id : null;

    const kit = await withAuth(async (db) => {
      const params = [k.name, k.clientId, JSON.stringify(k.colors), JSON.stringify(k.fonts), k.logo, k.business, k.whatsapp, k.notes, k.source];
      const { rows } = id
        ? await db.query(
            `UPDATE site_brand_kits SET name=$2, client_id=$3, colors=$4::jsonb, fonts=$5::jsonb, logo=$6,
               business=$7, whatsapp=$8, notes=$9, source=$10, updated_at=now()
             WHERE id=$1 RETURNING *`,
            [id, ...params],
          )
        : await db.query(
            `INSERT INTO site_brand_kits (name, client_id, colors, fonts, logo, business, whatsapp, notes, source)
             VALUES ($1,$2,$3::jsonb,$4::jsonb,$5,$6,$7,$8,$9) RETURNING *`,
            params,
          );
      return rows[0] ? mapKit(rows[0] as Record<string, unknown>) : null;
    });
    if (!kit) return json(res, 404, { error: "Kit não encontrado" });
    return json(res, id ? 200 : 201, { kit });
  } catch (error) {
    console.error(error);
    const msg =
      error instanceof Error && /site_brand_kits/.test(error.message)
        ? "Rode a migration 023_brand_kits.sql"
        : error instanceof Error && /client_id/.test(error.message)
          ? "Cliente não encontrado"
          : "Falha ao salvar o kit";
    return json(res, 500, { error: msg });
  }
}
