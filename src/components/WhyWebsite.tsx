import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { useLanguage } from "../i18n/LanguageContext";

/**
 * "Guia para continuar invisível": a seção fica presa na tela e a rolagem só
 * avança os passos, um por vez. No fim, todos são riscados e aparece a virada.
 *
 * Só prende UMA vez por carregamento: depois que a seção prendeu a tela (ou foi
 * pulada pelo menu), ao sair dela para qualquer lado ela encolhe para o tamanho
 * normal (já concluída). Se a altura que some estava acima da tela, a posição da
 * página é compensada. Assim, rolar de novo ou voltar ao topo não trava aqui.
 */
function WhyWebsite() {
  const { t } = useLanguage();
  const lenis = useLenis();
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [done, setDone] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const collapsedRef = useRef(false);
  const enteredRef = useRef(false); // a seção já prendeu a tela alguma vez
  const leftRef = useRef(false); // saiu dela (para cima ou para baixo): encolhe quando a rolagem parar
  /** posição (na tela) da seção logo abaixo do guia, medida antes de encolher */
  const anchorBefore = useRef<number | null>(null);
  const steps = t.why.steps;
  const stepCount = steps.length;

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const el = sectionRef.current;
      if (!el || collapsedRef.current) return;
      const r = el.getBoundingClientRect();
      const header = parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
      if (r.top <= header + 1 && r.bottom > header) enteredRef.current = true;
      // passou dela inteira (inclusive pulando pelo menu) ou, depois de entrar, voltou para cima
      if (r.bottom <= header || (enteredRef.current && r.top > header + 4)) leftRef.current = true;
      const track = Math.max(1, r.height - (window.innerHeight - header));
      const progress = Math.min(1, Math.max(0, (header - r.top) / track));
      const next = Math.min(stepCount - 1, Math.floor(progress * (stepCount + 1)));
      setActive((prev) => (prev === next ? prev : next));
      const fin = progress >= stepCount / (stepCount + 1);
      setDone((prev) => (prev === fin ? prev : fin));
    };
    const schedule = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };
    schedule();
    const unsubscribe = lenis?.on("scroll", schedule);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      unsubscribe?.();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [lenis, stepCount]);

  // Encolhe só com a página parada (não atrapalha uma rolagem em andamento, como um clique no menu)
  useEffect(() => {
    if (collapsed) return;
    const id = window.setInterval(() => {
      const el = sectionRef.current;
      if (!el || !leftRef.current || lenis?.isScrolling) return;
      // só compensa a rolagem se a seção estiver acima da tela (a altura que some fica para trás)
      const below = el.nextElementSibling;
      anchorBefore.current = el.getBoundingClientRect().top < 0 && below ? below.getBoundingClientRect().top : null;
      collapsedRef.current = true;
      setActive(stepCount - 1);
      setDone(true);
      setCollapsed(true);
    }, 250);
    return () => window.clearInterval(id);
  }, [collapsed, lenis, stepCount]);

  // Compensa a altura que sumiu acima da tela, no mesmo quadro, para a página não pular.
  // Mede a seção de baixo antes e depois (o navegador às vezes já compensa sozinho, por
  // "scroll anchoring"; calcular pela altura somava duas vezes e jogava a página para cima).
  useLayoutEffect(() => {
    const el = sectionRef.current;
    const before = anchorBefore.current;
    anchorBefore.current = null;
    if (!collapsed || !el || before === null) return;
    const below = el.nextElementSibling;
    if (!below) return;
    const delta = below.getBoundingClientRect().top - before;
    const y = Math.max(0, window.scrollY + delta);
    if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
    else if (Math.abs(delta) > 0.5) window.scrollTo(0, y);
  }, [collapsed, lenis]);

  const goHire = () => {
    lenis?.scrollTo("#contratar", { duration: 1.1 });
  };

  return (
    <section
      ref={sectionRef}
      id="por-que"
      className="relative w-full scroll-mt-(--header-h)"
      style={collapsed ? undefined : { height: `calc(100svh + ${stepCount + 1} * 26svh)` }}
    >
      <div className={collapsed ? "flex items-center py-16 sm:py-24" : "sticky top-(--header-h) flex h-[calc(100svh-var(--header-h))] items-center"}>
        <div className="mx-auto w-full max-w-5xl px-4 sm:px-6 md:px-8">
          <p className="eyebrow text-sm font-medium tracking-widest uppercase opacity-60 [@media(max-height:680px)]:hidden">{t.why.eyebrow}</p>
          <h2 className="season-over mt-2 max-w-2xl text-xl font-semibold tracking-tight sm:text-3xl md:text-4xl">{t.why.title}</h2>

          <ol className="mt-4 space-y-0.5 sm:mt-8 sm:space-y-1">
            {steps.map((step, index) => {
              const on = !done && active === index;
              const passed = done || index < active;
              return (
                <li
                  key={step}
                  aria-current={on ? "step" : undefined}
                  className={`flex w-full items-baseline gap-3 border-l-2 px-3 py-1.5 [@media(max-height:680px)]:py-1 transition-[opacity,background-color,border-color] duration-300 sm:gap-4 sm:px-4 sm:py-2.5 ${
                    on
                      ? "border-neutral-900 bg-neutral-100/80 dark:border-white dark:bg-neutral-900/60"
                      : passed
                        ? "border-neutral-300 opacity-70 dark:border-neutral-700"
                        : "border-transparent opacity-35"
                  }`}
                >
                  <span className={`w-5 shrink-0 font-mono text-sm tabular-nums ${on ? "" : "opacity-50"}`}>{index + 1}.</span>
                  {/* O risco "se desenha" da esquerda para a direita quando o passo fica para trás */}
                  <span
                    className={`text-sm leading-snug font-medium transition-colors duration-300 sm:text-lg ${on ? "text-neutral-900 dark:text-white" : ""}`}
                    style={{
                      backgroundImage: "linear-gradient(rgb(239 68 68 / 0.8), rgb(239 68 68 / 0.8))",
                      backgroundRepeat: "no-repeat",
                      backgroundPosition: "0 58%",
                      backgroundSize: passed ? "100% 2px" : "0% 2px",
                      transition: "background-size 0.55s cubic-bezier(0.22, 0.8, 0.28, 1), color 0.3s",
                      WebkitBoxDecorationBreak: "clone",
                      boxDecorationBreak: "clone",
                    }}
                  >
                    {step}
                    {passed ? <span className="sr-only"> (descartado)</span> : null}
                  </span>
                </li>
              );
            })}
          </ol>

          <div className={`transition-[opacity,translate] duration-500 ${done ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}>
            <p className="mt-4 max-w-xl text-base font-semibold tracking-tight sm:mt-8 sm:text-xl">{t.why.punchline}</p>
            <button
              type="button"
              onClick={goHire}
              tabIndex={done ? 0 : -1}
              className="mt-3 inline-flex items-center justify-center border border-neutral-900 bg-neutral-900 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 dark:border-[#f9f9f9] dark:bg-[#f9f9f9] dark:text-neutral-900"
            >
              {t.why.cta}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhyWebsite;
