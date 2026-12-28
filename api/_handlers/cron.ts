import { timingSafeEqual } from "node:crypto";
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { json } from "../_lib/auth.js";
import { withAuth } from "../_lib/db.js";
import { loadIgCredential, nothingDueYet, publishDue, refreshIfNeeded, rememberNextDue, syncInstagram } from "../_lib/instagram.js";
import { pluggyConfigured, syncAllItems } from "../_lib/pluggy.js";
import { loadToday } from "../_lib/crmToday.js";
import { sendDigest } from "../_lib/digestEmail.js";
import { generateReport, isMondayBrt } from "../_lib/learning.js";

/**
 * Tarefas automáticas. Autoriza com `Authorization: Bearer $CRON_SECRET`
 * (a Vercel Cron manda esse header sozinha quando CRON_SECRET existe).
 *
 * ?tasks=publish → só publica posts vencidos (rodar a cada 5–10 min). Não toca no
 *                  banco se a dica no cache diz que o próximo post ainda não venceu,
 *                  para o Neon poder dormir entre um post e outro.
 * ?tasks=daily   → publica + renova token + sincroniza Instagram e finanças + resumo por e-mail
 * ?tasks=learning → gera o relatório de aprendizado da última semana (o daily também faz, às segundas)
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  const secret = process.env.CRON_SECRET ?? "";
  const got = String(req.headers.authorization ?? "").replace(/^Bearer\s+/i, "");
  const ok =
    secret.length >= 16 &&
    got.length === secret.length &&
    timingSafeEqual(Buffer.from(got), Buffer.from(secret));
  if (!ok) return json(res, 401, { error: "Não autorizado" });

  const tasks = String(req.query.tasks ?? "daily");
  const out: Record<string, unknown> = {};

  const hint = tasks === "publish" ? await nothingDueYet() : { skip: false };
  if (hint.skip) {
    out.publish = { skipped: "nada vencido", next: hint.next ? new Date(hint.next).toISOString() : null };
  } else {
    try {
      out.publish = await publishDue(withAuth);
    } catch (e) {
      out.publish = { error: e instanceof Error ? e.message : String(e) };
    }
    try {
      const next = await withAuth(rememberNextDue);
      out.next = next ? new Date(next).toISOString() : null;
    } catch {
      // sem tabela/cache: o próximo ciclo confere de novo
    }
  }

  if (tasks === "daily") {
    try {
      out.instagram = await withAuth(async (db) => {
        const cred = await loadIgCredential(db);
        if (!cred) return { skipped: "não conectado" };
        const fresh = await refreshIfNeeded(db, cred);
        return syncInstagram(db, fresh, { pages: 2 });
      });
    } catch (e) {
      out.instagram = { error: e instanceof Error ? e.message : String(e) };
    }
    if (pluggyConfigured()) {
      try {
        out.finance = await syncAllItems(withAuth);
      } catch (e) {
        out.finance = { error: e instanceof Error ? e.message : String(e) };
      }
    }
    // Resumo do dia por e-mail (depois do sync, para incluir faturas atualizadas)
    if (process.env.RESEND_API_KEY) {
      try {
        out.digest = await sendDigest(await loadToday());
      } catch (e) {
        out.digest = { error: e instanceof Error ? e.message : String(e) };
      }
    }
  }

  // Aprendizado do funil: relatório semanal, às segundas (horário de Brasília) ou sob demanda
  if (tasks === "learning" || (tasks === "daily" && isMondayBrt())) {
    try {
      out.learning = { reportId: await generateReport(withAuth, "last", "cron") };
    } catch (e) {
      out.learning = { error: e instanceof Error ? e.message : String(e) };
    }
  }

  return json(res, 200, { ok: true, tasks, ...out });
}
