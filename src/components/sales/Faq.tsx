import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { FAQ, WA_DEFAULT, tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { COPY } from "./copy";
import { SectionHead, WaIcon, btnWa } from "./ui";

const C = COPY.faq;

/** Quanto tempo o "digitando…" aparece antes da resposta (0 com movimento reduzido). */
const TYPING_MS = 750;

type Turn = { i: number; done: boolean };

/**
 * Perguntas frequentes em formato de conversa: as dúvidas viram respostas rápidas,
 * tocar em uma "envia" a pergunta e o Pedro responde na hora. Todas as respostas
 * continuam no HTML (as ainda não abertas ficam ocultas), com dados estruturados para o Google.
 */
export default function Faq() {
  const { locale } = useLanguage();
  const pt = locale === "pt";
  const [turns, setTurns] = useState<Turn[]>([]);
  const scroller = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  useEffect(() => {
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "faq-ld";
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map((f) => ({ "@type": "Question", name: tr(f.q, locale), acceptedAnswer: { "@type": "Answer", text: tr(f.a, locale) } })),
    });
    document.getElementById("faq-ld")?.remove();
    document.head.appendChild(el);
    return () => el.remove();
  }, [locale]);

  useEffect(() => {
    const pending = timers.current;
    return () => pending.forEach((t) => window.clearTimeout(t));
  }, []);

  // Mantém a conversa rolada até a última mensagem
  useEffect(() => {
    const el = scroller.current;
    if (el) el.scrollTo({ top: el.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [turns, reduce]);

  const ask = (i: number) => {
    if (turns.some((t) => t.i === i)) return;
    track("faq_ask", { q: i });
    if (reduce) {
      setTurns((prev) => [...prev, { i, done: true }]);
      return;
    }
    setTurns((prev) => [...prev, { i, done: false }]);
    timers.current.push(
      window.setTimeout(() => setTurns((prev) => prev.map((t) => (t.i === i ? { ...t, done: true } : t))), TYPING_MS),
    );
  };

  const reset = () => {
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];
    setTurns([]);
  };

  const asked = new Set(turns.map((t) => t.i));
  const left = FAQ.map((f, i) => ({ f, i })).filter(({ i }) => !asked.has(i));
  const answered = turns.filter((t) => t.done).length;

  return (
    <section id="duvidas" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <div className="grid gap-10 md:grid-cols-[minmax(0,4fr)_minmax(0,7fr)] md:gap-14">
        <div className="md:sticky md:top-[calc(var(--header-h,72px)+24px)] md:self-start">
          <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} />
          <div className="mt-6 hidden items-center gap-3 md:flex">
            <span className="relative grid size-12 place-items-center rounded-full bg-neutral-900 text-sm font-bold text-white dark:bg-[#f9f9f9] dark:text-neutral-900" aria-hidden>
              PB
              <span className="absolute right-0 bottom-0 size-3.5 rounded-full border-2 border-[#f9f9f9] bg-[#25d366] dark:border-[#121212]" />
            </span>
            <p className="text-sm leading-snug">
              <span className="block font-semibold">Pedro Bossle</span>
              <span className="opacity-60">{pt ? "Responde na hora aqui" : "Replies instantly here"}</span>
            </p>
          </div>
          <div className="mt-6 hidden flex-wrap items-center gap-3 md:flex">
            <a href={waLink(tr(WA_DEFAULT, locale))} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "faq" })} className={btnWa}>
              <WaIcon className="size-4" />
              {pt ? "Falar no WhatsApp" : "Chat on WhatsApp"}
            </a>
          </div>
        </div>

        {/* Janela de conversa */}
        <div className="flex h-[min(36rem,calc(100svh-var(--header-h,56px)-2.5rem))] min-h-[22rem] flex-col overflow-hidden rounded-3xl bg-[#efeae2] shadow-sm ring-1 ring-black/5 dark:bg-[#0b141a] dark:ring-white/10">
          <div className="flex shrink-0 items-center justify-between gap-3 bg-[#128c4a] px-4 py-3 text-white dark:bg-[#1f2c34]">
            <p className="text-sm font-semibold">
              {pt ? "Dúvidas frequentes" : "Frequently asked"}
              <span className="ml-2 text-xs font-normal tabular-nums text-white/70">
                {answered}/{FAQ.length}
              </span>
            </p>
            {turns.length ? (
              <button type="button" onClick={reset} className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium text-white/85 transition hover:bg-white/15">
                {pt ? "Recomeçar" : "Start over"}
              </button>
            ) : null}
          </div>

          {/* data-lenis-prevent: a rolagem suave do site não "rouba" o scroll de dentro do chat */}
          <div ref={scroller} data-lenis-prevent className="chat-scroll min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-3 py-4 sm:px-5" aria-live="polite">
            <Bubble side="in">
              {pt ? "Oi! Toque numa pergunta aqui embaixo que eu respondo." : "Hi! Tap a question below and I'll answer it."}
            </Bubble>
            {turns.map(({ i, done }) => {
              const f = FAQ[i]!;
              return (
                <div key={i} className="space-y-3">
                  <Bubble side="out">{tr(f.q, locale)}</Bubble>
                  {done ? <Bubble side="in">{tr(f.a, locale)}</Bubble> : <Typing />}
                </div>
              );
            })}
            {!left.length ? (
              <Bubble side="in">
                {tr(C.more, locale)}
                <a
                  href={waLink(tr(WA_DEFAULT, locale))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => track("whatsapp_click", { place: "faq-chat" })}
                  className="mt-2 inline-flex items-center gap-1.5 font-semibold text-[#128c4a] underline underline-offset-4 dark:text-[#4be08a]"
                >
                  <WaIcon className="size-4" />
                  WhatsApp
                </a>
              </Bubble>
            ) : null}
          </div>

          {/* Respostas rápidas: as perguntas que ainda não foram feitas */}
          <div data-lenis-prevent className="chat-scroll max-h-[38%] shrink-0 overflow-y-auto overscroll-contain border-t border-black/5 bg-white/60 px-3 py-3 sm:px-5 dark:border-white/10 dark:bg-white/5">
            {left.length ? (
              <ul className="flex flex-wrap gap-2" aria-label={pt ? "Perguntas disponíveis" : "Available questions"}>
                {left.map(({ f, i }) => (
                  <li key={f.q.pt}>
                    <button
                      type="button"
                      onClick={() => ask(i)}
                      className="cursor-pointer rounded-full border border-[#128c4a]/35 bg-white px-3.5 py-2 text-left text-xs font-medium text-[#0b5c31] transition hover:-translate-y-0.5 hover:border-[#128c4a] sm:text-sm dark:border-[#4be08a]/35 dark:bg-[#1f2c34] dark:text-[#4be08a]"
                    >
                      {tr(f.q, locale)}
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="py-1 text-center text-xs opacity-60">{pt ? "Acabaram as perguntas. Quer recomeçar? Toque em “Recomeçar”." : "No more questions. Tap “Start over” to replay."}</p>
            )}
          </div>
        </div>
      </div>

      {/* Respostas ainda não abertas: ficam no HTML, mas escondidas (como uma lista recolhida) */}
      <div hidden>
        {left.map(({ f }) => (
          <div key={f.q.pt}>
            <h3>{tr(f.q, locale)}</h3>
            <p>{tr(f.a, locale)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Bubble({ side, children }: { side: "in" | "out"; children: React.ReactNode }) {
  const out = side === "out";
  return (
    <div className={`flex ${out ? "justify-end" : "justify-start"} animate-[bubble-in_0.3s_cubic-bezier(0.22,0.8,0.28,1)_both] motion-reduce:animate-none`}>
      <p
        className={`max-w-[88%] px-3.5 py-2.5 text-sm leading-relaxed shadow-[0_1px_1px_rgb(0_0_0/0.12)] sm:max-w-[80%] sm:text-[0.95rem] ${
          out
            ? "rounded-2xl rounded-tr-sm bg-[#d9fdd3] text-neutral-900 dark:bg-[#005c4b] dark:text-white"
            : "rounded-2xl rounded-tl-sm bg-white text-neutral-900 dark:bg-[#202c33] dark:text-neutral-100"
        }`}
      >
        {children}
        <span className={`mt-1 block text-right text-[10px] tracking-wide opacity-50 ${out ? "" : "hidden"}`}>✓✓</span>
      </p>
    </div>
  );
}

function Typing() {
  return (
    <div className="flex justify-start" role="status" aria-label="digitando">
      <p className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3.5 shadow-[0_1px_1px_rgb(0_0_0/0.12)] dark:bg-[#202c33]">
        {[0, 1, 2].map((d) => (
          <span key={d} className="size-1.5 animate-[bounce-dot_1s_ease-in-out_infinite] rounded-full bg-neutral-400" style={{ animationDelay: `${d * 0.15}s` }} />
        ))}
      </p>
    </div>
  );
}
