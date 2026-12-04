import { useEffect, useRef, useState, type ReactNode } from "react";

/** Evento que pede para montar tudo já (ex.: clique num link do menu). */
export const MOUNT_ALL = "deferred:mount";

/**
 * Monta filhos só quando próximos da viewport (melhora o LCP no celular),
 * ou antes disso: no primeiro toque/rolagem, com #âncora na URL, quando
 * um link pede (MOUNT_ALL) ou em segundo plano, com a página já carregada e parada.
 */
function DeferredMount({ children, rootMargin = "200px 0px" }: { children: ReactNode; rootMargin?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(() => typeof window !== "undefined" && (Boolean(window.location.hash) || typeof IntersectionObserver === "undefined"));

  useEffect(() => {
    const el = ref.current;
    if (!el || ready) return;
    const go = () => setReady(true);
    const io = new IntersectionObserver(([entry]) => entry?.isIntersecting && go(), { rootMargin });
    io.observe(el);
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "hashchange", MOUNT_ALL] as const;
    events.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }));
    // Com a página já carregada e parada, monta o resto em segundo plano: assim o primeiro
    // clique num link (ex.: o avião do Contato) não monta tudo no meio da rolagem e não trava.
    let idle = 0;
    let timer = 0;
    const whenIdle = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) idle = ric(go, { timeout: 4000 });
      else timer = window.setTimeout(go, 1500);
    };
    const afterLoad = () => (timer = window.setTimeout(whenIdle, 1800));
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    return () => {
      io.disconnect();
      events.forEach((e) => window.removeEventListener(e, go));
      window.removeEventListener("load", afterLoad);
      window.clearTimeout(timer);
      const cic = (window as Window & { cancelIdleCallback?: (id: number) => void }).cancelIdleCallback;
      if (idle && cic) cic(idle);
    };
  }, [ready, rootMargin]);

  return <div ref={ref}>{ready ? children : null}</div>;
}

export default DeferredMount;
