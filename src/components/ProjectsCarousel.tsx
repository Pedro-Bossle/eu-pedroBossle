import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type TransitionEvent } from "react";
import { Link } from "react-router";
import { caseSlug } from "../data/caseSlug";
import { projectImage, useSiteProjects } from "../data/siteProjects";
import type { Project } from "../types/project";
import { useLanguage } from "../i18n/LanguageContext";
import { tx, txList } from "../i18n/localize";

const SWIPE_THRESHOLD = 60;
const AUTO_PLAY_MS = 6000;
const TRANSITION_MS = 720;
const EASE = "cubic-bezier(0.16, 1, 0.3, 1)";
/** Clones de cada lado: os vizinhos aparecem nas laterais sem buraco no loop. */
const CLONES = 2;

function ProjectSlide({ project, loadImage, active, onActivate }: { project: Project; loadImage: boolean; active: boolean; onActivate?: () => void }) {
  const { locale, t } = useLanguage();
  const logo = projectImage(project.image);
  const live = project.visibility !== "private" && project.link;

  return (
    <article
      aria-hidden={!active}
      onClick={active ? undefined : onActivate}
      className={`
        pc-slide relative flex w-(--pc-w) shrink-0 flex-col overflow-hidden
        rounded-[28px] bg-white shadow-[0_30px_80px_-50px_rgb(0_0_0/0.45)] ring-1 ring-black/5
        transition-[opacity,scale,filter] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]
        dark:bg-[#161616] dark:ring-white/10
        md:min-h-105 md:flex-row
        [--card-bg:#ffffff] dark:[--card-bg:#161616]
        ${active ? "opacity-100" : "scale-[0.92] cursor-pointer opacity-45 saturate-50 hover:opacity-70"}
      `}
    >
      {/* Lado da marca: cor do projeto, pontilhado, brilho e logo flutuando */}
      <div className="relative order-1 h-40 sm:h-56 md:order-2 md:h-auto md:w-[50%] md:self-stretch">
        {/* Fundo de cor que se dissolve no cartão por máscara. Ele passa da metade do cartão (o próprio
            cartão corta nas bordas), então não existe uma borda reta no meio onde aparecia a linha. */}
        <div aria-hidden className="pc-brand-bg pointer-events-none absolute inset-x-0 top-0 -bottom-16 overflow-hidden md:inset-y-0 md:right-0 md:-left-[45%]" style={{ backgroundColor: project.visual.background }}>
          <div className="absolute inset-0 bg-[radial-gradient(circle,currentColor_1px,transparent_1px)] bg-size-[14px_14px] opacity-25" style={{ color: project.visual.accent }} />
          <div className="pc-glow absolute top-1/2 left-1/2 h-44 w-44 -translate-1/2 rounded-full opacity-45 blur-2xl md:h-64 md:w-64 md:blur-3xl" style={{ backgroundColor: project.visual.accent }} />
          <div className="absolute -right-10 -bottom-10 size-48 rounded-full border-[18px] opacity-15" style={{ borderColor: project.visual.accent }} />
        </div>
        {logo && loadImage ? (
          <img
            src={logo}
            alt={`${t.projects.logoAlt} ${project.title}`}
            width={320}
            height={320}
            loading="lazy"
            decoding="async"
            draggable={false}
            className="pc-logo absolute top-1/2 left-1/2 z-10 h-[70%] w-[70%] -translate-1/2 object-contain drop-shadow-[0_20px_30px_rgb(0_0_0/0.25)]"
          />
        ) : null}
        <span className="absolute top-4 right-4 z-10 flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur">
          {live ? <span className="size-1.5 animate-pulse rounded-full bg-[#4ade80]" /> : null}
          {live ? (locale === "pt" ? "No ar" : "Live") : locale === "pt" ? "Sistema interno" : "Internal system"}
        </span>
      </div>

      <div className="relative z-10 order-2 flex flex-1 flex-col justify-start gap-2.5 px-5 pt-3 pb-5 sm:gap-3 sm:px-6 sm:py-7 md:justify-center md:order-1 md:w-[50%] md:gap-4 md:px-10 md:py-12">
        <p className="flex flex-wrap items-center gap-2 text-[11px] font-semibold tracking-[0.16em] uppercase">
          {txList(project.category, locale).slice(0, 2).map((c) => (
            <span key={c} className="rounded-full px-2.5 py-1" style={{ background: `color-mix(in srgb, ${project.visual.accent} 16%, transparent)`, color: "inherit" }}>
              {c}
            </span>
          ))}
          <span className="opacity-45">{project.year}</span>
        </p>
        <h3 className="line-clamp-1 text-xl leading-tight font-bold tracking-tight text-neutral-900 sm:text-2xl md:line-clamp-2 md:text-3xl dark:text-neutral-50">{project.title}</h3>
        <p className="line-clamp-3 min-h-[4.1em] max-w-md text-sm leading-relaxed text-neutral-600 sm:text-[15px] md:line-clamp-4 dark:text-neutral-400">{tx(project.description, locale)}</p>
        <div className="flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((tech) => (
            <span key={tech} className="rounded-md border border-black/8 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300">
              {tech}
            </span>
          ))}
          {project.stack.length > 4 ? <span className="rounded-md px-1.5 py-0.5 text-[11px] font-medium text-neutral-500">+{project.stack.length - 4}</span> : null}
        </div>
        <div className="mt-2 flex flex-wrap gap-2">
          {live ? (
            <a
              href={project.link}
              target="_blank"
              rel="noopener noreferrer"
              tabIndex={active ? 0 : -1}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-neutral-900 px-4 text-sm sm:min-h-10 font-semibold text-white transition hover:-translate-y-0.5 dark:bg-white dark:text-neutral-900"
            >
              {t.projects.access}
              <span aria-hidden>↗</span>
            </a>
          ) : null}
          {project.case ? (
            <Link
              to={`/estudos-de-caso?caso=${caseSlug(project.title)}`}
              tabIndex={active ? 0 : -1}
              className="inline-flex min-h-9 items-center gap-1 rounded-full border border-black/15 px-4 text-sm sm:min-h-10 font-medium transition hover:-translate-y-0.5 hover:border-black/40 dark:border-white/15 dark:hover:border-white/40"
            >
              {t.projects.readCase}
              <span aria-hidden>→</span>
            </Link>
          ) : null}
        </div>
      </div>
    </article>
  );
}

const ProjectsCarousel = () => {
  const { t } = useLanguage();
  const all = useSiteProjects();
  // Todos os projetos visíveis no painel, nos dois modos. Sistemas internos (sem link público)
  // aparecem com o selo "Sistema interno". Para tirar um do site, use "ocultar" no painel.
  const projects = all;
  const n = projects.length;
  /** [2 clones do fim] + reais + [2 clones do início]: loop sem salto e com vizinhos à vista */
  const track = useMemo(() => {
    if (n === 0) return [];
    const at = (i: number) => projects[((i % n) + n) % n];
    return Array.from({ length: n + CLONES * 2 }, (_, k) => {
      const p = at(k - CLONES);
      return { p, key: k < CLONES || k >= n + CLONES ? `clone-${k}-${p.title}` : p.title };
    });
  }, [projects, n]);
  /** Posição no trilho: CLONES = primeiro real */
  const [pos, setPos] = useState(CLONES);
  const [animate, setAnimate] = useState(true);
  const [paused, setPaused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [inView, setInView] = useState(false);
  const [dragX, setDragX] = useState(0);
  const rootRef = useRef<HTMLDivElement>(null);
  const jumping = useRef(false);
  const dragStart = useRef<{ x: number; y: number; id: number } | null>(null);
  const dragged = useRef(false);

  const logical = n === 0 ? 0 : (((pos - CLONES) % n) + n) % n;
  const current = projects[Math.min(logical, n - 1)];

  const goTo = useCallback((index: number) => {
    if (jumping.current) return;
    setAnimate(true);
    setPos(index + CLONES);
  }, []);
  const next = useCallback(() => {
    if (n === 0 || jumping.current) return;
    setAnimate(true);
    setPos((p) => Math.min(p + 1, n + CLONES));
  }, [n]);
  const prev = useCallback(() => {
    if (n === 0 || jumping.current) return;
    setAnimate(true);
    setPos((p) => Math.max(p - 1, CLONES - 1));
  }, [n]);

  const onTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== "transform" || n === 0) return;
    if (pos >= n + CLONES || pos < CLONES) {
      jumping.current = true;
      setAnimate(false);
      setPos(pos >= n + CLONES ? pos - n : pos + n);
    }
  };

  useEffect(() => {
    if (animate) return;
    const id = window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => {
        setAnimate(true);
        jumping.current = false;
      }),
    );
    return () => window.cancelAnimationFrame(id);
  }, [animate, pos]);

  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);

  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(Boolean(e?.isIntersecting)), { rootMargin: "80px 0px", threshold: 0.2 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const playing = inView && !paused && !hidden && n > 1 && !reduce && dragX === 0;

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(next, AUTO_PLAY_MS);
    return () => window.clearTimeout(id);
  }, [pos, playing, next]);

  // Trackpad (dois dedos para o lado) e Shift + rodinha: um projeto por gesto, ignorando a inércia
  const viewportRef = useRef<HTMLDivElement>(null);
  const navRef = useRef({ next, prev });
  useEffect(() => {
    navRef.current = { next, prev };
  }, [next, prev]);
  const empty = n === 0;
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    let acc = 0;
    let cooling = false;
    let quiet = 0;
    const onWheel = (e: WheelEvent) => {
      const dx = e.deltaX || (e.shiftKey ? e.deltaY : 0);
      if (Math.abs(dx) <= Math.abs(e.shiftKey ? 0 : e.deltaY)) return; // gesto vertical: deixa a página rolar
      e.preventDefault();
      window.clearTimeout(quiet);
      // o gesto "acaba" depois de um respiro sem eventos (a inércia do trackpad não conta como novo gesto)
      quiet = window.setTimeout(() => {
        cooling = false;
        acc = 0;
      }, 180);
      if (cooling) return;
      acc += dx;
      if (Math.abs(acc) > 36) {
        if (acc > 0) navRef.current.next();
        else navRef.current.prev();
        cooling = true;
        acc = 0;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      window.clearTimeout(quiet);
    };
  }, [empty]);

  // Arrastar (mouse e toque): o cartão segue o dedo
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as Element).closest("a,button")) return;
    dragStart.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
    dragged.current = false;
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = dragStart.current;
    if (!s) return;
    const dx = e.clientX - s.x;
    if (!dragged.current && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(e.clientY - s.y)) {
      dragged.current = true;
      e.currentTarget.setPointerCapture(s.id);
    }
    if (dragged.current) setDragX(dx);
  };
  const onPointerUp = () => {
    if (dragged.current) {
      if (dragX < -SWIPE_THRESHOLD) next();
      else if (dragX > SWIPE_THRESHOLD) prev();
    }
    dragStart.current = null;
    dragged.current = false;
    setDragX(0);
  };

  const onKey = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  if (n === 0 || !current) return null;

  return (
    <div
      ref={rootRef}
      className="pc w-full"
      role="region"
      aria-roledescription="carousel"
      aria-label={t.projects.title}
      tabIndex={0}
      onKeyDown={onKey}
      // O tempo continua com o mouse em cima (antes parava e parecia travado); só pausa quando
      // alguém navega pelo teclado (foco visível), para dar tempo de ler.
      onFocus={(e) => (e.target as Element).matches(":focus-visible") && setPaused(true)}
      onBlur={() => setPaused(false)}
      style={{ "--pc-accent": current.visual.accent } as CSSProperties}
    >
      <div
        ref={viewportRef}
        className={`pc-viewport -mx-4 overflow-hidden px-0 py-4 touch-pan-y select-none sm:-mx-6 md:-mx-8 ${dragX ? "cursor-grabbing" : "cursor-grab"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        <div
          className="flex gap-4 [--pc-w:86%] md:[--pc-w:78%]"
          style={{
            transform: `translate3d(calc((100% - var(--pc-w)) / 2 - ${pos} * (var(--pc-w) + 1rem) + ${dragX}px), 0, 0)`,
            transition: animate && dragX === 0 ? `transform ${TRANSITION_MS}ms ${EASE}` : "none",
            willChange: "transform",
          }}
          onTransitionEnd={onTransitionEnd}
        >
          {track.map(({ p, key }, i) => (
            <ProjectSlide key={key} project={p} loadImage={Math.abs(i - pos) <= 2} active={i === pos} onActivate={() => (i < pos ? prev() : next())} />
          ))}
        </div>
      </div>

      {/* Navegação: setas, miniaturas com logo e barra do tempo */}
      <div className="mt-6 flex items-center gap-3">
        <button
          type="button"
          onClick={prev}
          aria-label={t.projects.previousAria}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-black/15 bg-white text-lg transition hover:-translate-x-0.5 hover:border-black/40 dark:border-white/15 dark:bg-[#1a1a1a] dark:hover:border-white/40"
        >
          ←
        </button>
        <div className="pc-thumbs min-w-0 flex-1 overflow-x-auto [scrollbar-width:none]">
          <div className="mx-auto flex w-max gap-2.5 px-4 py-3">
          {projects.map((p, i) => {
            const on = logical === i;
            const logo = projectImage(p.image);
            return (
              <button
                key={p.title}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`${t.projects.goTo} ${p.title}`}
                aria-current={on ? "true" : undefined}
                title={p.title}
                className={`relative grid size-12 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-xl transition-all duration-500 ${on ? "-translate-y-1 shadow-lg ring-2 ring-offset-2 ring-offset-[#f9f9f9] dark:ring-offset-[#121212]" : "opacity-50 grayscale hover:-translate-y-0.5 hover:opacity-100 hover:grayscale-0"}`}
                style={{ background: p.visual.background, ...(on ? { "--tw-ring-color": p.visual.accent } : {}) } as CSSProperties}
              >
                {logo ? <img src={logo} alt="" loading="lazy" className="h-3/4 w-3/4 object-contain" draggable={false} /> : <span className="text-xs font-bold text-white">{p.title[0]}</span>}
                {on && playing ? <span key={pos} className="pc-progress absolute inset-x-0 bottom-0 h-1" style={{ background: p.visual.accent, animationDuration: `${AUTO_PLAY_MS}ms` }} /> : null}
              </button>
            );
          })}
          </div>
        </div>
        <button
          type="button"
          onClick={next}
          aria-label={t.projects.nextAria}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-black/15 bg-white text-lg transition hover:translate-x-0.5 hover:border-black/40 dark:border-white/15 dark:bg-[#1a1a1a] dark:hover:border-white/40"
        >
          →
        </button>
      </div>
      <p className="mt-2 text-center text-[11px] tracking-wide tabular-nums opacity-45" aria-live="polite">
        {logical + 1} / {n} · {current.title}
      </p>
    </div>
  );
};

export default ProjectsCarousel;
