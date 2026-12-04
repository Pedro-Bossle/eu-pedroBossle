/**
 * Depois de um deploy novo, uma aba aberta antes dele ainda pede os arquivos da
 * versão antiga (ex.: Instagram-XXXX.js), que não existem mais (404). Aqui a
 * página recarrega UMA vez sozinha para pegar a versão nova, com trava contra loop.
 */
import { lazy, type ComponentType } from "react";

const KEY = "devbossle-chunk-reload";
const CHUNK_ERROR = /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|Unable to preload CSS|MIME type/i;

export function isChunkError(err: unknown): boolean {
  const msg = err instanceof Error ? `${err.name} ${err.message}` : String(err ?? "");
  return CHUNK_ERROR.test(msg);
}

/** Recarrega se não recarregou nos últimos 20 s. Devolve true se vai recarregar. */
export function reloadForNewVersion(): boolean {
  try {
    const last = Number(sessionStorage.getItem(KEY) || 0);
    if (Date.now() - last < 20_000) return false;
    sessionStorage.setItem(KEY, String(Date.now()));
  } catch {
    /* sem sessionStorage: recarrega mesmo assim */
  }
  window.location.reload();
  return true;
}

/** Igual ao React.lazy, mas recarrega a página se o arquivo da versão antiga sumiu. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any -- mesmo tipo do React.lazy
export function lazyRetry<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  return lazy(() =>
    factory().catch((err: unknown) => {
      if (isChunkError(err) && reloadForNewVersion()) return new Promise<never>(() => {}); // espera o reload
      throw err;
    }),
  );
}

/** Erros de carregamento que o Vite avisa (pré-carregamento de JS/CSS). */
export function installChunkReload() {
  window.addEventListener("vite:preloadError", (event) => {
    if (reloadForNewVersion()) event.preventDefault();
  });
  window.addEventListener("unhandledrejection", (event) => {
    if (isChunkError(event.reason)) reloadForNewVersion();
  });
}
