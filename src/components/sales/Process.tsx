import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { GUARANTEES, STEPS, tr } from "../../data/business";
import { COPY } from "./copy";
import { SectionHead, card } from "./ui";

const C = COPY.process;

type Pt = { x: number; y: number };

/** Caminho suave que passa por todos os pontos, serpenteando entre eles. */
function trailPath(pts: Pt[], h: number, amp: number) {
  if (!pts.length) return "";
  let d = `M ${pts[0].x} 0 C ${pts[0].x} ${pts[0].y * 0.5}, ${pts[0].x} ${pts[0].y * 0.5}, ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const dy = b.y - a.y;
    const s = i % 2 ? 1 : -1;
    d += ` C ${a.x + amp * s} ${a.y + dy * 0.55}, ${b.x - amp * s} ${b.y - dy * 0.55}, ${b.x} ${b.y}`;
  }
  const last = pts[pts.length - 1];
  d += ` C ${last.x} ${last.y + 40}, ${last.x} ${h - 20}, ${last.x} ${h}`;
  return d;
}

/**
 * Como funciona: uma trilha tracejada se desenha conforme a rolagem e cada
 * passo aparece quando ela chega nele. No computador os cartões alternam de
 * lado e a trilha serpenteia entre eles; no celular ela desce pela esquerda.
 */
export default function Process() {
  const { locale } = useLanguage();
  const listRef = useRef<HTMLOListElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const nodeRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const nodeY = useRef<number[]>([]);
  const [geo, setGeo] = useState({ d: "", w: 0, h: 0 });
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [reached, setReached] = useState(reduce ? STEPS.length : 0);
  const guaranteeRef = useRef<HTMLDivElement>(null);
  const [filled, setFilled] = useState(reduce);

  // Quando o cartão de garantias aparece por inteiro (fim da seção), ele enche de água
  useEffect(() => {
    const el = guaranteeRef.current;
    if (!el || filled) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setFilled(true);
          io.disconnect();
        }
      },
      { threshold: 0.6 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [filled]);

  // Mede onde ficam os marcadores e monta a trilha passando por eles
  useEffect(() => {
    const ol = listRef.current;
    if (!ol) return;
    const measure = () => {
      const r = ol.getBoundingClientRect();
      const pts = nodeRefs.current.filter(Boolean).map((n) => {
        const nr = n!.getBoundingClientRect();
        return { x: nr.left - r.left + nr.width / 2, y: nr.top - r.top + nr.height / 2 };
      });
      nodeY.current = pts.map((p) => p.y);
      const desktop = window.matchMedia("(min-width: 768px)").matches;
      setGeo({ d: trailPath(pts, r.height, desktop ? 130 : 14), w: r.width, h: r.height });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(ol);
    return () => ro.disconnect();
  }, [locale]);

  // Progresso da trilha pela rolagem (direto no SVG, sem re-render a cada quadro)
  useEffect(() => {
    const ol = listRef.current;
    const svg = svgRef.current;
    if (!ol || !svg) return;
    if (reduce) {
      svg.style.setProperty("--trail", "0");
      return;
    }
    let raf = 0;
    const update = () => {
      raf = 0;
      const r = ol.getBoundingClientRect();
      const drawn = Math.max(0, Math.min(r.height, window.innerHeight * 0.7 - r.top));
      svg.style.setProperty("--trail", String(1 - drawn / Math.max(1, r.height)));
      const n = nodeY.current.filter((y) => drawn >= y - 30).length;
      setReached((prev) => (prev === n ? prev : n));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [geo, reduce]);

  return (
    <section id="como-funciona" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-14 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} />

      <ol ref={listRef} className="relative mt-10 grid gap-8 md:mt-14 md:grid-cols-2 md:gap-x-44 md:gap-y-6">
        {/* Trilha: tracejado apagado de fundo + tracejado verde que se desenha */}
        <svg ref={svgRef} aria-hidden className="pointer-events-none absolute inset-0 -z-0 overflow-visible" width={geo.w} height={geo.h} viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`}>
          <defs>
            <mask id="trail-dashes" maskUnits="userSpaceOnUse">
              <path d={geo.d} fill="none" stroke="#fff" strokeWidth="8" strokeDasharray="8 10" strokeLinecap="round" />
            </mask>
          </defs>
          <path d={geo.d} fill="none" strokeWidth="2.5" strokeDasharray="8 10" strokeLinecap="round" className="stroke-black/12 dark:stroke-white/12" />
          <path
            d={geo.d}
            fill="none"
            stroke="#25d366"
            strokeWidth="4"
            pathLength={1}
            strokeDasharray="1 1"
            mask="url(#trail-dashes)"
            style={{ strokeDashoffset: "var(--trail, 1)", transition: "stroke-dashoffset 0.15s linear" }}
          />
        </svg>

        {STEPS.map((s, i) => {
          const on = i < reached;
          const right = i % 2 === 1;
          return (
            <li key={s.title.pt} className={`relative pl-14 md:pl-0 ${right ? "md:col-start-2 md:mt-16" : "md:col-start-1"} ${i > 1 ? "md:-mt-4" : ""}`} style={{ gridRow: `${i + 1}` }}>
              {/* Marcador na trilha */}
              <span
                ref={(el) => {
                  nodeRefs.current[i] = el;
                }}
                className={`absolute top-6 left-2 z-10 grid size-9 place-items-center rounded-full text-sm font-bold transition-all duration-500 md:top-8 ${
                  right ? "md:-left-24" : "md:left-auto md:-right-24"
                } ${on ? "scale-110 bg-[#25d366] text-[#06301a] shadow-[0_0_0_6px_rgb(37_211_102/0.18)]" : "bg-neutral-200 text-neutral-500 dark:bg-neutral-800 dark:text-neutral-400"}`}
              >
                {i + 1}
              </span>
              <div
                className={`${card} p-5 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] sm:p-6 ${
                  on ? "translate-x-0 translate-y-0 opacity-100" : `opacity-0 ${right ? "md:translate-x-10" : "md:-translate-x-10"} translate-y-4 md:translate-y-0`
                }`}
              >
                <p className="text-xs font-semibold tracking-wide text-[#128c4a] uppercase dark:text-[#4be08a]">{tr(s.when, locale)}</p>
                <h3 className="mt-1 text-lg font-semibold tracking-tight sm:text-xl">{tr(s.title, locale)}</h3>
                <p className="mt-2 text-sm leading-relaxed opacity-75">{tr(s.text, locale)}</p>
              </div>
            </li>
          );
        })}
      </ol>

      <div ref={guaranteeRef} className={`relative isolate mt-12 overflow-hidden p-6 sm:p-8 ${card}`}>
        {/* Água: duas camadas, com ondas, que descem do topo até o fundo do cartão */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10">
          {[
            { delay: "0.3s", tone: "bg-[#25d366]/10", wave: "text-[#25d366]/10", speed: "7s" },
            { delay: "0s", tone: "bg-[#25d366]/15", wave: "text-[#25d366]/15", speed: "5s" },
          ].map((layer) => (
            <div
              key={layer.delay}
              className="absolute inset-x-0 top-0 transition-[height] duration-[2600ms] ease-[cubic-bezier(0.22,0.8,0.28,1)] motion-reduce:transition-none"
              style={{ height: filled ? "100%" : "0%", transitionDelay: layer.delay }}
            >
              <svg
                viewBox="0 0 1200 40"
                preserveAspectRatio="none"
                className={`absolute -bottom-[39px] left-0 h-10 w-[200%] -scale-y-100 animate-[water-wave_var(--speed)_linear_infinite] motion-reduce:animate-none ${layer.wave}`}
                style={{ "--speed": layer.speed } as CSSProperties}
                fill="currentColor"
              >
                <path d="M0 40V20C100 0 200 0 300 20s200 20 300 0 200-20 300 0 200 20 300 0V40Z" />
              </svg>
              <div className={`h-full ${layer.tone}`} />
            </div>
          ))}
        </div>
        <p className="text-sm font-medium tracking-widest uppercase opacity-60">{tr(C.guarantee, locale)}</p>
        <ul className="mt-5 grid gap-6 md:grid-cols-3">
          {GUARANTEES.map((g) => (
            <li key={g.title.pt} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#25d366]/15 text-[#128c4a] dark:text-[#4be08a]" aria-hidden>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" />
                </svg>
              </span>
              <span>
                <span className="block font-semibold tracking-tight">{tr(g.title, locale)}</span>
                <span className="mt-1 block text-sm leading-relaxed opacity-70">{tr(g.text, locale)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
