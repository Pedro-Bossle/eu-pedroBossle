import type Lenis from "lenis";
import { MOUNT_ALL } from "../components/DeferredMount";

/** Rola até uma seção da home, montando as seções sob demanda antes se precisar. */
export function scrollToSection(hash: string, lenis?: Lenis | null, duration = 1.1) {
  const id = hash.replace(/^#/, "");
  window.dispatchEvent(new Event(MOUNT_ALL));
  const started = performance.now();
  const tick = () => {
    const el = document.getElementById(id);
    if (el) {
      if (lenis) lenis.scrollTo(el, { offset: -8, duration });
      else el.scrollIntoView({ behavior: "smooth" });
      history.replaceState(null, "", `#${id}`);
    } else if (performance.now() - started < 2500) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
