import { getCache } from "@vercel/functions";

/**
 * Cache compartilhado entre as execuções na Vercel (Runtime Cache, grátis no
 * Hobby até 1M leituras/mês). Serve para responder sem acordar o Neon: cada
 * consulta ao banco o mantém ligado por 5 min e isso gasta as CU-hours do plano.
 *
 * Tudo aqui é "melhor esforço": se o cache falhar ou não existir (dev local),
 * quem chama simplesmente vai ao banco como antes.
 */
const cache = (() => {
  try {
    return getCache({ namespace: "devbossle" });
  } catch {
    return null;
  }
})();

export const CACHE_KEYS = {
  /** Quando vence o próximo post do Instagram (ou null se não há nenhum). */
  igNextDue: "ig-next-due",
  /** Projetos do carrossel do site. */
  publicProjects: "public-projects",
  /** Temas sazonais salvos no painel. */
  publicThemes: "public-themes",
} as const;

export async function cacheGet<T>(key: string): Promise<T | undefined> {
  if (!cache) return undefined;
  try {
    const v = await cache.get(key);
    return v === null || v === undefined ? undefined : (v as T);
  } catch {
    return undefined;
  }
}

export async function cacheSet(key: string, value: unknown, ttlSeconds: number): Promise<void> {
  if (!cache) return;
  try {
    await cache.set(key, value, { ttl: ttlSeconds });
  } catch {
    // sem cache: a próxima leitura vai ao banco
  }
}

export async function cacheDelete(key: string): Promise<void> {
  if (!cache) return;
  try {
    await cache.delete(key);
  } catch {
    // ignora
  }
}
