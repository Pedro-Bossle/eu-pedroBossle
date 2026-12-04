import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";

import HeroBalloon from "./HeroBalloon";
import type { HeroIcon } from "./HeroBalloon";
import BlocksIcon from "./icons/BlocksIcon";
import PlaneIcon from "./icons/PlaneIcon";
import FaqIcon from "./icons/FaqIcon";
import { useLanguage } from "../i18n/LanguageContext";
import { WA_DEFAULT, tr, waLink } from "../data/business";
import { track } from "../lib/track";
import { scrollToSection } from "../lib/scrollToSection";
import { COPY } from "./sales/copy";
import AudienceToggle from "./recruiter/AudienceToggle";
import { WaIcon, btnLine, btnWa } from "./sales/ui";

const H = COPY.hero;

/** Mensagens que o dono de um negócio receberia no WhatsApp, vindas do site dele. */
const CHAT_MESSAGES = {
  pt: ["Oi! Vi o site de vocês. Tem horário amanhã?", "Quanto custa o corte com barba?", "Vocês entregam no meu bairro?", "Queria um orçamento para sexta 😊", "Posso mandar uma foto do pedido?"],
  en: ["Hi! Saw your site. Any slots tomorrow?", "How much is a cut and beard trim?", "Do you deliver to my area?", "I'd like a quote for Friday 😊", "Can I send a photo of my order?"],
} as const;

/** Balão que alterna "digitando…" e uma mensagem; com movimento reduzido fica só com a primeira. */
function HeroChat({ messages }: { messages: readonly string[] }) {
  const reduce = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const [i, setI] = useState(0);
  // off: escondido embaixo (sem transição) · dots/msg: visível · out: sobe e esmaece devagar
  const [phase, setPhase] = useState<"off" | "dots" | "msg" | "out">(reduce ? "msg" : "off");
  const [seen, setSeen] = useState(reduce); // já mostrou alguma mensagem?

  useEffect(() => {
    if (reduce) return;
    const wait = phase === "off" ? (seen ? 900 : 1800) : phase === "dots" ? 1700 : phase === "msg" ? 4200 : 700;
    const timer = window.setTimeout(() => {
      if (phase === "off") {
        // A próxima mensagem só entra depois que o balão sumiu por completo
        if (seen) setI((n) => (n + 1) % messages.length);
        setPhase("dots");
      } else if (phase === "dots") {
        setSeen(true);
        setPhase("msg");
      } else if (phase === "msg") setPhase("out");
      else setPhase("off");
    }, wait);
    return () => window.clearTimeout(timer);
  }, [phase, seen, reduce, messages.length]);

  return (
    <span
      aria-hidden
      className={`absolute top-2 left-[calc(100%+1.6rem)] hidden origin-bottom-left items-center rounded-2xl rounded-bl-sm bg-[#25d366] px-3.5 py-2 text-sm leading-none font-semibold tracking-normal whitespace-nowrap text-[#06301a] shadow-[0_6px_14px_-6px_rgb(18_140_74/0.7)] sm:flex ${
        phase === "off"
          ? "translate-y-2 scale-95 opacity-0 transition-none"
          : phase === "out"
            ? "-translate-y-2 opacity-0 blur-[2px] transition-[opacity,translate,filter] duration-700 ease-in-out"
            : "translate-y-0 scale-100 opacity-100 blur-0 transition-[opacity,translate,scale,filter] duration-500 ease-out"
      }`}
    >
      {phase === "dots" || (phase === "off" && !seen) ? (
        <span key="dots" className="flex h-5 animate-[bubble-in_0.6s_ease-out_both] items-center gap-[3px]">
          {[0, 1, 2].map((d) => (
            <i key={d} className="hero-dot block size-1.5 rounded-full bg-white sm:size-2" style={{ animationDelay: `${d * 0.16}s` }} />
          ))}
        </span>
      ) : (
        <span key={i} className="flex h-5 animate-[bubble-in_0.7s_ease-out_both] items-center">
          {messages[i]}
        </span>
      )}
    </span>
  );
}

const TRAVEL_MS = {
  blocks: 900,
  contact: 1250,
} as const;

const Hero = () => {
  const { t, locale } = useLanguage();
  /*
    Guarda qual balão está atualmente com hover.

    null       → nenhum
    github     → GitHub
    contact    → Contato
    blocks     → Projetos
  */
  const [active, setActive] = useState<HeroIcon | null>(null);
  const [traveling, setTraveling] = useState<"blocks" | "contact" | null>(null);
  const scrollTimeoutRef = useRef<number | null>(null);
  const clearTimeoutRef = useRef<number | null>(null);
  const travelingRef = useRef(false);
  const lenis = useLenis((l) => {
    // Rolando a página (inclusive pelos links do menu), a arte do balão some e não liga sozinha
    // quando um balão passa por baixo do mouse parado.
    if (!travelingRef.current && l.isScrolling) setActive(null);
  });
  useEffect(() => {
    travelingRef.current = traveling !== null;
  }, [traveling]);

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
      if (clearTimeoutRef.current) window.clearTimeout(clearTimeoutRef.current);
    };
  }, []);

  const travelTo = (target: "blocks" | "contact", hash: string) => {
    if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    if (clearTimeoutRef.current) window.clearTimeout(clearTimeoutRef.current);

    // Celular/tablet (toque): a arte voando por cima do texto durante a rolagem ficava estranha. Só rola.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
      setTraveling(null);
      setActive(null);
      scrollToSection(hash, lenis, 1.2);
      return;
    }

    setTraveling(target);
    setActive(target);

    const animMs = TRAVEL_MS[target];
    // Scroll starts late so the prop animation can play; state clears only after it ends.
    const scrollAt = Math.round(animMs * 0.72);

    scrollTimeoutRef.current = window.setTimeout(() => {
      scrollToSection(hash, lenis, 1.35);
    }, scrollAt);

    clearTimeoutRef.current = window.setTimeout(() => {
      setTraveling(null);
      setActive(null);
    }, animMs);
  };

  const showIcon = (icon: HeroIcon) => {
    if (traveling || lenis?.isScrolling) return;
    setActive(icon);
  };

  const hideIcon = () => {
    if (traveling) return;
    setActive(null);
  };

  return (
    <section
      id="inicio"
      className="
        relative
        flex
        min-h-[calc(100vh-50px)]
        items-center
        overflow-hidden
        px-6
        py-12

        md:px-10
      "
    >
      {/* =====================================================
          CONTEÚDO DA HERO

          Mobile:
          1 coluna

          Desktop:
          70% conteúdo
          30% balões
          ===================================================== */}

      <div
        className="
          mx-auto
          grid
          w-full
          max-w-6xl
          grid-cols-1
          gap-10

          md:grid-cols-[7fr_3fr]
          md:items-center
        "
      >
        {/* ===================================================
            ÁREA PRINCIPAL — 70%
            =================================================== */}

        <div className="relative z-10">
          {/* H1 = identificador (profissão + cidade) + nome — mesmo visual de antes,
              mas o Google lê "Desenvolvedor web em Caxias do Sul — Pedro Bossle" */}

          <AudienceToggle className="mb-7" />
          <h1 className="season-over">
            <span className="mb-3 block text-xs font-medium tracking-widest uppercase opacity-60 sm:text-sm">{tr(H.eyebrow, locale)}</span>
            <span className="block text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
              {tr(H.title1, locale)}{" "}
              <br className="hidden sm:block" />
              {/* Destaque discreto: "WhatsApp" em verde, com uma estrelinha */}
              {(() => {
                const [before, after = ""] = tr(H.title2, locale).split("WhatsApp");
                return (
                  <>
                    {before}
                    <span className="relative inline-block text-[#128c4a] dark:text-[#4be08a]">
                      WhatsApp
                      {/* Enfeite: sublinhado à mão que se desenha + balãozinho "digitando…" do WhatsApp */}
                      <svg aria-hidden viewBox="0 0 200 12" preserveAspectRatio="none" className="absolute -bottom-1 left-0 h-2.5 w-full text-[#25d366] sm:-bottom-1.5 sm:h-3">
                        <path className="hero-swoosh" d="M3 8C40 2 78 11 118 5s60 1 79 3" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" pathLength={1} />
                      </svg>
                      <HeroChat messages={CHAT_MESSAGES[locale]} />
                    </span>
                    {after}
                  </>
                );
              })()}
            </span>
            <span className="sr-only"> — Pedro Bossle, desenvolvedor web em Caxias do Sul</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-70 md:text-lg">{tr(H.text, locale)}</p>

          <div className="season-over mt-8 flex flex-wrap gap-3">
            <a
              href={waLink(tr(WA_DEFAULT, locale))}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "hero" })}
              className={btnWa}
            >
              <WaIcon className="size-5" />
              {tr(H.cta, locale)}
            </a>
            <a
              href="#contratar"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection("#contratar", lenis, 1.35);
              }}
              className={btnLine}
            >
              {tr(H.call, locale)}
            </a>
            <a
              href="#modelos"
              onClick={(event) => {
                event.preventDefault();
                scrollToSection("#modelos", lenis, 1.35);
              }}
              className={`${btnLine} hidden sm:inline-flex`}
            >
              {tr(H.models, locale)}
            </a>
          </div>
        </div>

        {/* ===================================================
            ÁREA DOS BALÕES — 30%
            =================================================== */}

        <div
          className="
            season-over
            relative
            z-20
            grid
            grid-cols-2
            gap-3
            md:flex
            md:min-h-70
            md:flex-col
            md:justify-center
          "
        >
          {/* =================================================
              PROJETOS
              ================================================= */}

          <HeroBalloon
            href="#projetos"
            decoSlot="balloon-0"
            title={t.hero.balloonProjects}
            description={t.hero.balloonProjectsDesc}
            icon={<BlocksIcon className="h-7 w-7" />}
            onHover={() => showIcon("blocks")}
            onLeave={hideIcon}
            onActivate={() => travelTo("blocks", "#projetos")}
          />

          {/* =================================================
              DIAGNÓSTICO GRÁTIS
              ================================================= */}

          <HeroBalloon
            href="#diagnostico"
            decoSlot="balloon-1"
            title={locale === "pt" ? "Diagnóstico grátis" : "Free check-up"}
            description={locale === "pt" ? "Nota do seu site em 10 segundos" : "Your site's score in 10 seconds"}
            icon={
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#16a34a]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 14l4-4M3.3 17a9 9 0 1 1 17.4 0" />
                <circle cx="12" cy="14" r="1.5" fill="currentColor" />
              </svg>
            }
            onHover={() => showIcon("check")}
            onLeave={hideIcon}
            onActivate={() => scrollToSection("#diagnostico", lenis, 1.2)}
          />

          {/* =================================================
              DÚVIDAS
              ================================================= */}

          <HeroBalloon
            href="#duvidas"
            decoSlot="balloon-3"
            title={locale === "pt" ? "Dúvidas" : "FAQ"}
            description={locale === "pt" ? "Prazo, preço, domínio e mais" : "Timeline, price, domain and more"}
            icon={
              <svg viewBox="0 0 24 24" className="h-6 w-6 text-[#16a34a]" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z" />
                <path d="M10 9.5a2.2 2.2 0 1 1 3 2c-.6.3-1 .8-1 1.5" />
                <circle cx="12" cy="16" r=".9" fill="currentColor" />
              </svg>
            }
            onHover={() => showIcon("faq")}
            onLeave={hideIcon}
            onActivate={() => scrollToSection("#duvidas", lenis, 1.3)}
          />

          {/* =================================================
              CONTATO
              ================================================= */}

          <HeroBalloon
            href="#contratar"
            decoSlot="balloon-2"
            title={t.hero.balloonContact}
            description={t.hero.balloonContactDesc}
            icon={<PlaneIcon className="h-7 w-7" />}
            onHover={() => showIcon("contact")}
            onLeave={hideIcon}
            onActivate={() => travelTo("contact", "#contratar")}
          />
        </div>
      </div>

      {/* =====================================================
          ELEMENTOS ANIMADOS
          ===================================================== */}

      {/* =====================================================
          DIAGNÓSTICO — MEDIDOR ENTRA PELO CANTO DIREITO
          ===================================================== */}

      <div
        aria-hidden
        className={`pointer-events-none fixed top-1/2 right-0 z-50 transition-[translate,rotate,opacity] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          active === "check" ? "-translate-x-8 -translate-y-1/2 rotate-0 opacity-100" : "translate-x-full -translate-y-1/2 rotate-12 opacity-0"
        }`}
      >
        <div className="grid size-36 place-items-center rounded-full bg-white shadow-2xl ring-1 ring-black/5 sm:size-44 dark:bg-[#1a1a1a] dark:ring-white/10">
          <svg viewBox="0 0 120 120" className="absolute size-36 -rotate-90 sm:size-44">
            <circle cx="60" cy="60" r="50" fill="none" strokeWidth="9" className="stroke-black/8 dark:stroke-white/10" />
            <circle
              cx="60"
              cy="60"
              r="50"
              fill="none"
              strokeWidth="9"
              strokeLinecap="round"
              stroke="#16a34a"
              strokeDasharray={`${active === "check" ? 0.92 * 314 : 0} 314`}
              className="transition-[stroke-dasharray] delay-300 duration-[1200ms] ease-out"
            />
          </svg>
          <span className="relative text-center">
            <span className="block text-4xl font-black tabular-nums sm:text-5xl">92</span>
            <span className="text-xs opacity-60">/ 100</span>
          </span>
        </div>
      </div>

      {/* =====================================================
          DÚVIDAS — PERGUNTA E RESPOSTA DESCEM DO TOPO
          ===================================================== */}

      <div
        aria-hidden
        className={`pointer-events-none fixed top-0 left-1/2 z-50 transition-[translate,rotate,opacity] duration-1000 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          active === "faq" ? "-translate-x-1/2 translate-y-24 rotate-[-3deg] opacity-100" : "-translate-x-1/2 -translate-y-full rotate-6 opacity-0"
        }`}
      >
        <FaqIcon className="h-40 w-48 drop-shadow-xl sm:h-52 sm:w-64" />
      </div>

      {/* =====================================================
          AVIÃO — VOO ATÉ O CONTATO
          ===================================================== */}

      <div
        className={`
          pointer-events-none
          fixed
          bottom-0
          left-1/2
          z-50

          ${
            traveling === "contact"
              ? "animate-[plane-fly_1.25s_cubic-bezier(0.22,0.8,0.28,1)_forwards]"
              : `
                transition-[translate,rotate,opacity] duration-1000
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${
                  active === "contact"
                    ? "-translate-x-1/2 -translate-y-28 rotate-[-8deg] opacity-100"
                    : "-translate-x-1/2 translate-y-full rotate-12 opacity-0"
                }
              `
          }
        `}
      >
        <div
          className={`relative ${
            active === "contact" && traveling !== "contact"
              ? "animate-[plane-idle_2.4s_ease-in-out_infinite]"
              : ""
          }`}
        >
          {traveling === "contact" ? (
            <span
              aria-hidden
              className="
                absolute top-1/2 -left-8 h-1 w-16 -translate-y-1/2
                rounded-full bg-sky-300/50 blur-[1px]
                sm:-left-12 sm:w-24
                dark:bg-sky-200/40
              "
            />
          ) : null}
          <PlaneIcon
            className="
              h-44 w-44 drop-shadow-lg
              sm:h-60 sm:w-60
              md:h-72 md:w-72
            "
          />
        </div>
      </div>

      {/* =====================================================
          BLOCOS — ENTRAM E SEGUEM PARA PROJETOS
          ===================================================== */}

      <div
        className={`
          pointer-events-none
          fixed
          left-0
          top-1/2
          z-50

          ${
            traveling === "blocks"
              ? "animate-[blocks-travel_0.9s_cubic-bezier(0.16,1,0.3,1)_forwards]"
              : `
                transition-[translate,rotate,opacity]
                duration-1000
                ease-[cubic-bezier(0.16,1,0.3,1)]
                ${
                  active === "blocks"
                    ? "translate-x-5 -translate-y-1/2 rotate-0 opacity-100"
                    : "-translate-x-full -translate-y-1/2 -rotate-12 opacity-0"
                }
              `
          }
        `}
      >
        <BlocksIcon
          className="
            h-48 w-48
            sm:h-64 sm:w-64
            md:h-72 md:w-72
          "
        />
      </div>

      {/* =====================================================
          INDICADOR DE SCROLL
          ===================================================== */}

      <a
        href="#por-que"
        onClick={(event) => {
          event.preventDefault();
          scrollToSection("#por-que", lenis, 1.1);
        }}
        className="
          absolute
          bottom-6
          left-1/2
          hidden
          md:block

          animate-[scroll-cue_1.8s_ease-in-out_infinite]
          motion-reduce:animate-none

          text-xs
          opacity-70

          transition-opacity
          hover:opacity-100
        "
      >
        {t.hero.scroll}
      </a>
    </section>
  );
};

export default Hero;
