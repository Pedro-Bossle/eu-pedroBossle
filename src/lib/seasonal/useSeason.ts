/**
 * Tema sazonal da visita: vem da API (agenda do painel) uma vez por carregamento.
 * Para testar: ?tema=natal | ano-novo | pascoa | halloween | black-friday (ou ?tema=off).
 * A escolha do teste vale até fechar a aba.
 */
import { useSyncExternalStore } from "react";
import { DEFAULT_SEASONS, SEASON_SLUGS, toPublic, todayInBrazil, type PublicSeason, type SeasonSlug } from "./schedule";

const PREVIEW_KEY = "devbossle-season-preview";
const subs = new Set<() => void>();
let current: PublicSeason | null = null;
let started = false;

function set(s: PublicSeason | null) {
  current = s;
  if (typeof document !== "undefined") {
    if (s) document.documentElement.dataset.season = s.slug;
    else delete document.documentElement.dataset.season;
  }
  subs.forEach((f) => f());
}

function previewFromUrl(): string | null {
  try {
    const q = new URLSearchParams(window.location.search).get("tema");
    if (q) sessionStorage.setItem(PREVIEW_KEY, q);
    return q ?? sessionStorage.getItem(PREVIEW_KEY);
  } catch {
    return new URLSearchParams(window.location.search).get("tema");
  }
}

function start() {
  if (started || typeof window === "undefined") return;
  started = true;
  const preview = previewFromUrl();
  if (preview === "off") return set(null);
  if (preview && SEASON_SLUGS.includes(preview as SeasonSlug)) {
    const t = DEFAULT_SEASONS.find((d) => d.slug === preview)!;
    return set({ ...toPublic(t, todayInBrazil()), bar: { ...t.bar, enabled: true } });
  }
  fetch("/api/orcamentos/public/theme")
    .then((r) => (r.ok ? r.json() : null))
    .then((d: { theme?: PublicSeason | null } | null) => set(d?.theme ?? null))
    .catch(() => set(null));
}

export function useSeason(): PublicSeason | null {
  return useSyncExternalStore(
    (f) => {
      subs.add(f);
      start();
      return () => subs.delete(f);
    },
    () => current,
    () => null,
  );
}
