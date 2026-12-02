/**
 * Quem está visitando: cliente (padrão, site de vendas) ou recrutador
 * (portfólio, experiência e stack). Lembra a escolha e aceita ?modo=portfolio.
 */
import { useSyncExternalStore } from "react";

export type Audience = "client" | "recruiter";
const KEY = "devbossle-audience";
const subs = new Set<() => void>();

function initial(): Audience {
  if (typeof window === "undefined") return "client";
  const q = new URLSearchParams(window.location.search).get("modo");
  if (q === "portfolio" || q === "portfólio" || q === "sobre" || q === "recrutador" || q === "recruiter") return "recruiter";
  if (q === "cliente" || q === "client") return "client";
  try {
    return localStorage.getItem(KEY) === "recruiter" ? "recruiter" : "client";
  } catch {
    return "client";
  }
}

let current: Audience = initial();

export function setAudience(a: Audience) {
  current = a;
  try {
    localStorage.setItem(KEY, a);
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  document.documentElement.dataset.audience = a;
  subs.forEach((f) => f());
}

export function useAudience(): Audience {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => current,
    () => "client",
  );
}
