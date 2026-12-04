import { useSyncExternalStore } from "react";

/* ---------- Ocultar valores (botão de olho do painel) ----------
 * Esconde os valores em R$ da tela do painel (para mostrar a tela a alguém, gravar,
 * trabalhar em público). Fica lembrado neste navegador. Documentos que vão para o
 * cliente (proposta, PDF, contrato) usam moneyRaw e mostram sempre o valor real. */
const HIDE_KEY = "orc-hide-values";
export const MONEY_MASK = "R$ ••••";
let hidden = (() => {
  try {
    return localStorage.getItem(HIDE_KEY) === "1";
  } catch {
    return false;
  }
})();
const subs = new Set<() => void>();

export function valuesHidden() {
  return hidden;
}
export function setValuesHidden(next: boolean) {
  hidden = next;
  try {
    localStorage.setItem(HIDE_KEY, next ? "1" : "0");
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  subs.forEach((f) => f());
}
export function useValuesHidden() {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => hidden,
    () => false,
  );
}

/** Valor real, sempre (documentos do cliente). */
export function moneyRaw(value: number) {
  return Number(value || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

/** Valor para a tela do painel: some quando "ocultar valores" está ligado. */
export function money(value: number) {
  return hidden ? MONEY_MASK : moneyRaw(value);
}

const compactFmt = new Intl.NumberFormat("pt-BR", { notation: "compact", maximumFractionDigits: 1 });
/** Número curto de eixo de gráfico de valores (ex.: 1,5 mil). */
export function compactValue(n: number) {
  return hidden ? "•••" : compactFmt.format(n);
}
/** Valor curto com R$ (ex.: R$ 1,5 mil). */
export function moneyShort(n: number) {
  return hidden ? MONEY_MASK : `R$ ${compactFmt.format(n)}`;
}

/**
 * Lê valor digitado em reais. Aceita "1.500,50", "1500,50", "1500.50", "R$ 180" e "1.500".
 * Com vírgula, o ponto é separador de milhar; sem vírgula, um único ponto seguido de 1–2
 * dígitos é decimal (180.50), e os demais são milhar (1.500).
 */
export function parseMoney(raw: string): number {
  const s = raw.replace(/[^\d,.-]/g, "");
  if (!s) return 0;
  let normalized: string;
  if (s.includes(",")) normalized = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d+\.\d{1,2}$/.test(s)) normalized = s;
  else normalized = s.replace(/\./g, "");
  const n = Number(normalized);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export function uid() {
  return crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`;
}
