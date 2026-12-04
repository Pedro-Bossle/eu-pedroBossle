import type Lenis from "lenis";
import { MOUNT_ALL } from "../components/DeferredMount";

/** Quanto a seção está fora do lugar onde a rolagem deveria deixá-la (como o Lenis calcula). */
function offTarget(el: HTMLElement, offset: number): number {
  const margin = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  return el.getBoundingClientRect().top - (margin + padding - offset);
}

/**
 * Rola até uma seção da home, montando as seções sob demanda antes se precisar.
 * O Lenis calcula o destino uma vez, no começo; se algo cresce no caminho (seções
 * montando, imagens), ao chegar ele confere e completa a rolagem (até 3 vezes).
 */
export function scrollToSection(hash: string, lenis?: Lenis | null, duration = 1.1) {
  const id = hash.replace(/^#/, "");
  const offset = -8;
  window.dispatchEvent(new Event(MOUNT_ALL));
  const started = performance.now();

  const settle = (el: HTMLElement, tries: number) => {
    // espera um quadro para o layout assentar (ex.: o guia que encolhe ao sair dele)
    window.setTimeout(() => {
      const miss = offTarget(el, offset);
      if (Math.abs(miss) <= 4 || tries <= 0 || !lenis) return;
      lenis.scrollTo(el, { offset, duration: Math.min(0.9, 0.35 + Math.abs(miss) / 4000), onComplete: () => settle(el, tries - 1) });
    }, 320);
  };

  const tick = () => {
    const el = document.getElementById(id);
    if (el) {
      if (lenis) lenis.scrollTo(el, { offset, duration, onComplete: () => settle(el, 3) });
      else el.scrollIntoView({ behavior: "smooth" });
    } else if (performance.now() - started < 2500) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
