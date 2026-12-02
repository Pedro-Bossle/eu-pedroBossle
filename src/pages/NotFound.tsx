import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, useLocation } from "react-router";
import { useLanguage } from "../i18n/LanguageContext";

const FLIGHT = "M-60 470 C 180 420, 300 140, 520 200 S 760 470, 640 380 S 560 150, 820 130 S 1120 240, 1280 60";

const reduceMotion = () => typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Balão no lugar do "0": dá para estourar (e ele enche de novo). */
function Balloon({ popped, onPop, label }: { popped: boolean; onPop: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onPop}
      aria-label={label}
      title={label}
      className="nf-balloon relative mx-[0.02em] inline-grid h-[0.92em] w-[0.72em] cursor-pointer place-items-center align-[-0.06em] outline-offset-8"
    >
      <svg viewBox="0 0 100 150" className={`nf-balloon-body absolute inset-0 h-[1.35em] w-full overflow-visible ${popped ? "nf-popped" : ""}`} aria-hidden>
        <path d="M50 112 C46 120 55 126 50 134 C46 140 51 143 49 148" fill="none" strokeWidth="2.2" className="stroke-black/40 dark:stroke-white/40" />
        <path d="M44 110 L56 110 L52 103 L48 103 Z" className="fill-sky-600 dark:fill-sky-500" />
        <path d="M50 4 C76 4 94 26 94 54 C94 82 70 104 50 104 C30 104 6 82 6 54 C6 26 24 4 50 4 Z" className="fill-sky-400 dark:fill-sky-500" />
        <path d="M50 4 C62 4 70 26 70 54 C70 82 60 104 50 104 C40 104 30 82 30 54 C30 26 38 4 50 4 Z" className="fill-sky-300/70 dark:fill-sky-400/70" />
        <ellipse cx="30" cy="34" rx="8" ry="15" transform="rotate(24 30 34)" className="fill-white/70" />
      </svg>
      {popped ? (
        <span className="nf-burst absolute inset-0" aria-hidden>
          {Array.from({ length: 12 }, (_, i) => (
            <i key={i} style={{ "--a": `${i * 30}deg`, "--d": `${0.9 + (i % 3) * 0.25}em` } as CSSProperties} />
          ))}
        </span>
      ) : null}
    </button>
  );
}

function NotFound() {
  const { t } = useLanguage();
  const nf = t.notFound;
  const { pathname } = useLocation();
  const stage = useRef<HTMLDivElement>(null);
  const flightRef = useRef<SVGPathElement>(null);
  const planeRef = useRef<SVGGElement>(null);
  const [typed, setTyped] = useState(() => (reduceMotion() ? Number.MAX_SAFE_INTEGER : 0));
  const [popped, setPopped] = useState(false);
  const [pops, setPops] = useState(0);

  const command = `cd ${decodeURIComponent(pathname)}`;

  // Terminal digitando o endereço que não existe
  useEffect(() => {
    if (reduceMotion()) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 1;
      setTyped(i);
      if (i >= command.length) window.clearInterval(id);
    }, 45);
    return () => window.clearInterval(id);
  }, [command]);

  // Voo do avião de papel pela trilha (some na ponta e recomeça)
  useEffect(() => {
    const path = flightRef.current;
    const plane = planeRef.current;
    if (!path || !plane) return;
    const len = path.getTotalLength();
    const at = (t: number) => {
      const p = path.getPointAtLength(len * t);
      const q = path.getPointAtLength(Math.min(len, len * t + 2));
      const deg = (Math.atan2(q.y - p.y, q.x - p.x) * 180) / Math.PI;
      plane.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${deg}deg)`;
    };
    if (reduceMotion()) return at(0.62);
    const ease = (x: number) => (x < 0.5 ? 2 * x * x : 1 - (-2 * x + 2) ** 2 / 2);
    let raf = 0;
    const t0 = performance.now();
    const tick = (now: number) => {
      at(ease(((now - t0) % 11000) / 11000));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Paralaxe leve seguindo o mouse (sem re-render)
  useEffect(() => {
    const el = stage.current;
    if (!el || reduceMotion()) return;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      el.style.setProperty("--my", ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    };
    window.addEventListener("pointermove", move);
    return () => window.removeEventListener("pointermove", move);
  }, []);

  const pop = () => {
    if (popped) return;
    setPopped(true);
    setPops((n) => n + 1);
    window.setTimeout(() => setPopped(false), 1400);
  };

  const done = typed >= command.length;

  return (
    <section aria-labelledby="nf-title" className="nf relative isolate flex min-h-[calc(100vh-50px)] items-center overflow-hidden px-6 py-16 md:px-10">
      {/* Fundo: grade de pontos que some nas bordas */}
      <div aria-hidden className="nf-dots pointer-events-none absolute inset-0 -z-10 text-black/[0.13] dark:text-white/[0.1]" />

      {/* Avião de papel perdido, fazendo um looping */}
      <svg aria-hidden viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 -z-10 h-full w-full">
        <path className="nf-trail fill-none stroke-black/15 dark:stroke-white/15" strokeWidth="2" strokeDasharray="6 10" d={FLIGHT} />
      </svg>
      {/* O avião passa por cima de tudo (inclusive do terminal) */}
      <svg aria-hidden viewBox="0 0 1200 600" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 z-20 h-full w-full drop-shadow-[0_8px_10px_rgb(0_0_0/0.12)]">
        <path ref={flightRef} d={FLIGHT} fill="none" stroke="none" />
        <g ref={planeRef} style={{ transform: "translate(-200px, -200px)" }}>
          {/* avião de papel (nariz para a direita) */}
          <g transform="translate(-26 -16)">
            <path d="M0 16 L52 0 L30 18 Z" className="fill-sky-100 dark:fill-sky-200" />
            <path d="M0 16 L30 18 L22 32 Z" className="fill-sky-300 dark:fill-sky-400" />
            <path d="M30 18 L52 0 L22 32 Z" className="fill-sky-500 dark:fill-sky-500" />
          </g>
        </g>
      </svg>

      <div ref={stage} className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-12 md:grid-cols-[1.15fr_1fr]">
        <div className="relative z-10">
          <p className="mb-3 text-sm font-medium tracking-widest uppercase opacity-60">{nf.eyebrow}</p>

          <p className="nf-digits flex items-end text-[clamp(6.5rem,22vw,15rem)] leading-[0.85] font-black tracking-[-0.06em] select-none">
            <span className="sr-only">404</span>
            <span aria-hidden className="nf-d nf-d1">4</span>
            <Balloon popped={popped} onPop={pop} label={nf.balloon} />
            <span aria-hidden className="nf-d nf-d3">4</span>
          </p>

          <h1 id="nf-title" className="mt-14 text-3xl font-bold tracking-tight sm:text-4xl">
            {nf.title}
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed opacity-70 md:text-lg">{nf.text}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/" className="rounded-full bg-black px-5 py-2.5 text-sm font-medium text-white transition-[translate,opacity] duration-200 hover:-translate-y-0.5 hover:opacity-90 dark:bg-white dark:text-black">
              ← {nf.home}
            </Link>
            <Link to="/#projetos" className="rounded-full border px-5 py-2.5 text-sm transition-[translate,background-color,color] duration-200 hover:-translate-y-0.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black">
              {nf.projects}
            </Link>
            <Link to="/contato" className="rounded-full border px-5 py-2.5 text-sm transition-[translate,background-color,color] duration-200 hover:-translate-y-0.5 hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black">
              {nf.contact}
            </Link>
          </div>
          <p className="mt-6 h-5 text-sm opacity-60" aria-live="polite">
            {pops ? nf.popped.replace("{n}", String(pops)) : nf.hint}
          </p>
        </div>

        {/* Terminal com o caminho que não existe */}
        <div className="nf-term relative z-10 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-[0_30px_80px_-40px_rgb(0_0_0/0.35)] dark:border-white/10 dark:bg-[#181818]">
          <div className="flex items-center gap-2 border-b border-black/10 px-4 py-3 dark:border-white/10">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
            <span className="ml-2 text-xs opacity-50">pedro@devbossle: ~</span>
          </div>
          <div className="min-h-56 px-5 py-5 font-mono text-[13px] leading-7 sm:text-sm">
            <p className="break-all">
              <span className="text-sky-600 dark:text-sky-400">~</span> <span className="opacity-50">$</span> {command.slice(0, typed)}
              {!done ? <span className="nf-caret" /> : null}
            </p>
            {done ? (
              <div className="nf-out">
                <p className="text-[#e0457b]">bash: {nf.noRoute}</p>
                <p>
                  <span className="text-sky-600 dark:text-sky-400">~</span> <span className="opacity-50">$</span> ls ./
                </p>
                <p className="grid grid-cols-2 gap-x-4 opacity-80 sm:grid-cols-3">
                  <Link to="/" className="underline-offset-4 hover:underline">inicio/</Link>
                  <Link to="/estudos-de-caso" className="underline-offset-4 hover:underline">estudos-de-caso/</Link>
                  <Link to="/contato" className="underline-offset-4 hover:underline">contato/</Link>
                  <Link to="/curriculo-virtual" className="underline-offset-4 hover:underline">curriculo/</Link>
                  <Link to="/#projetos" className="underline-offset-4 hover:underline">projetos/</Link>
                </p>
                <p>
                  <span className="text-sky-600 dark:text-sky-400">~</span> <span className="opacity-50">$</span> <span className="nf-caret" />
                </p>
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}

export default NotFound;
