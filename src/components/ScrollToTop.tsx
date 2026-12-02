import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { useLenis } from "lenis/react";

const ScrollToTop = () => {
  const { pathname, hash: urlHash, state } = useLocation();
  const section = (state as { section?: string } | null)?.section;
  const hash = section ? `#${section}` : urlHash;
  const [visible, setVisible] = useState(false);

  const lenis = useLenis((instance) => {
    const shouldShow = instance.scroll > 320;
    setVisible((prev) => (prev === shouldShow ? prev : shouldShow));
  });

  useEffect(() => {
    document.documentElement.dataset.sectionsSeen = "0";

    let cancelled = false;
    let attempts = 0;
    let retryTimer = 0;

    const scrollTop = () => {
      if (lenis) lenis.scrollTo(0, { immediate: true });
      else window.scrollTo(0, 0);
    };

    const go = () => {
      if (cancelled) return;

      if (hash) {
        const target = document.querySelector(hash);
        if (target) {
          // Seções acima ainda podem estar carregando e empurrar a página:
          // rola de novo até a posição ficar estável — mas para assim que a pessoa rolar
          let checks = 0;
          const stop = () => {
            cancelled = true;
            window.clearTimeout(retryTimer);
          };
          const userEvents = ["wheel", "touchstart", "keydown", "pointerdown"] as const;
          userEvents.forEach((ev) => window.addEventListener(ev, stop, { once: true, passive: true }));
          // Tira o #seção do endereço (fica só "/")
          if (window.location.hash) window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
          const settle = () => {
            if (cancelled) {
              userEvents.forEach((ev) => window.removeEventListener(ev, stop));
              return;
            }
            const el = document.querySelector(hash);
            if (!el) return;
            const top = el.getBoundingClientRect().top;
            if (Math.abs(top) > 12) {
              if (lenis) lenis.scrollTo(el as HTMLElement, { immediate: true, force: true });
              else el.scrollIntoView();
            }
            if (checks++ < 8) retryTimer = window.setTimeout(settle, 250);
            else userEvents.forEach((ev) => window.removeEventListener(ev, stop));
          };
          settle();
          return;
        }
        // Lazy sections may still be mounting.
        if (attempts < 80) {
          attempts += 1;
          retryTimer = window.setTimeout(go, 40);
          return;
        }
      }

      scrollTop();
    };

    const frame = window.requestAnimationFrame(go);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      window.clearTimeout(retryTimer);
    };
  }, [pathname, hash, lenis]);

  return (
    <button
      type="button"
      aria-label="Voltar ao topo"
      onClick={() => lenis?.scrollTo(0, { duration: 1.2 })}
      className={`
        fixed right-4 bottom-5 z-50 print:hidden
        flex h-11 w-11 items-center justify-center
        rounded-full border border-black/15 bg-white
        text-lg text-neutral-800 shadow-sm
        transition-all duration-300
        sm:right-6 sm:bottom-8
        dark:border-white/15 dark:bg-[#1a1a1a] dark:text-neutral-200
        ${
          visible
            ? "translate-y-0 opacity-100"
            : "pointer-events-none translate-y-3 opacity-0"
        }
      `}
    >
      ↑
    </button>
  );
};

export default ScrollToTop;
