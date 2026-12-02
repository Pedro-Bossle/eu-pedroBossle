import { useEffect, useRef, useState, type ReactNode } from "react";

/** Evento que pede para montar tudo já (ex.: clique num link do menu). */
export const MOUNT_ALL = "deferred:mount";

/**
 * Monta filhos só quando próximos da viewport (melhora o LCP no celular),
 * ou antes disso: no primeiro toque/rolagem, com #âncora na URL ou quando
 * um link pede (MOUNT_ALL).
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
    return () => {
      io.disconnect();
      events.forEach((e) => window.removeEventListener(e, go));
    };
  }, [ready, rootMargin]);

  return <div ref={ref}>{ready ? children : null}</div>;
}

export default DeferredMount;
