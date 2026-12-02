import { useEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";

import HeroBalloon from "./HeroBalloon";
import type { HeroIcon } from "./HeroBalloon";
import BlocksIcon from "./icons/BlocksIcon";
import PlaneIcon from "./icons/PlaneIcon";
import { useLanguage } from "../i18n/LanguageContext";
import { WA_DEFAULT, tr, waLink } from "../data/business";
import projectsData from "../data/projects.json";
import { track } from "../lib/track";
import { scrollToSection } from "../lib/scrollToSection";
import { COPY } from "./sales/copy";
import AudienceToggle from "./recruiter/AudienceToggle";
import { WaIcon, btnLine, btnWa } from "./sales/ui";

const H = COPY.hero;
/** Projetos publicados (selo "sites e sistemas no ar"). */
const LIVE_COUNT = (projectsData as { visibility: string }[]).filter((p) => p.visibility === "public").length;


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
  const lenis = useLenis();

  useEffect(() => {
    return () => {
      if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
      if (clearTimeoutRef.current) window.clearTimeout(clearTimeoutRef.current);
    };
  }, []);

  const travelTo = (target: "blocks" | "contact", hash: string) => {
    if (scrollTimeoutRef.current) window.clearTimeout(scrollTimeoutRef.current);
    if (clearTimeoutRef.current) window.clearTimeout(clearTimeoutRef.current);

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
    if (traveling) return;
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
          <h1>
            <span className="mb-3 block text-xs font-medium tracking-widest uppercase opacity-60 sm:text-sm">{tr(H.eyebrow, locale)}</span>
            <span className="block text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl md:text-6xl">
              {tr(H.title1, locale)}{" "}
              {/* Destaque: "WhatsApp" num selo com moldura tracejada que anda + estrelinhas */}
              {(() => {
                const [before, after = ""] = tr(H.title2, locale).split("WhatsApp");
                return (
                  <>
                    {before}
                    <span className="hero-tag relative mx-0.5 inline-block -rotate-2 px-2.5 text-[#128c4a] sm:px-3.5 dark:text-[#4be08a]">
                      <svg aria-hidden className="pointer-events-none absolute -inset-y-0.5 inset-x-0 size-auto h-[calc(100%+4px)] w-full overflow-visible" preserveAspectRatio="none">
                        <rect x="1.5" y="1.5" width="calc(100% - 3px)" height="calc(100% - 3px)" rx="14" fill="rgb(37 211 102 / 0.1)" stroke="#25d366" strokeWidth="3" strokeDasharray="12 9" strokeLinecap="round" className="hero-ants" />
                      </svg>
                      <span className="relative">WhatsApp</span>
                      <span aria-hidden className="absolute -top-3 -right-3 sm:-top-5 sm:-right-5">
                        {[
                          "top-0 right-0 size-6 sm:size-8 [animation-delay:0.9s]",
                          "-top-3 right-6 size-3 sm:-top-4 sm:right-9 sm:size-4 [animation-delay:1.25s]",
                          "top-6 -right-2 size-2.5 sm:top-8 sm:size-3 [animation-delay:1.5s]",
                        ].map((c) => (
                          <svg key={c} viewBox="0 0 24 24" className={`hero-star absolute text-[#16b858] dark:text-[#4be08a] ${c}`} fill="currentColor">
                            <path d="M12 0c.9 7.2 4.8 11.1 12 12-7.2.9-11.1 4.8-12 12-.9-7.2-4.8-11.1-12-12C7.2 11.1 11.1 7.2 12 0z" />
                          </svg>
                        ))}
                      </span>
                    </span>
                    {after}
                  </>
                );
              })()}
            </span>
            <span className="sr-only"> — Pedro Bossle, desenvolvedor web em Caxias do Sul</span>
          </h1>

          <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-70 md:text-lg">{tr(H.text, locale)}</p>

          <div className="mt-8 flex flex-wrap gap-3">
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
                travelTo("contact", "#contratar");
              }}
              className={btnLine}
            >
              {tr(H.call, locale)}
            </a>
            <a
              href="#modelos"
              onClick={(event) => {
                event.preventDefault();
                travelTo("blocks", "#modelos");
              }}
              className={`${btnLine} hidden sm:inline-flex`}
            >
              {tr(H.models, locale)}
            </a>
          </div>

          {/* Selos de confiança */}
          <dl className="mt-10 grid max-w-xl grid-cols-3 gap-4 border-t border-black/10 pt-6 dark:border-white/10">
            {[String(LIVE_COUNT), "7", "50%"].map((n, i) => (
              <div key={i}>
                <dt className="sr-only">{tr(H.trust[i], locale)}</dt>
                <dd className="text-2xl font-bold tracking-tight tabular-nums sm:text-3xl">{i === 0 ? `${n}+` : n}</dd>
                <dd className="mt-0.5 text-xs leading-snug opacity-60 sm:text-sm">{tr(H.trust[i], locale)}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ===================================================
            ÁREA DOS BALÕES — 30%
            =================================================== */}

        <div
          className="
            relative
            z-20
            flex
            min-h-70
            flex-col
            justify-center
            gap-3
          "
        >
          {/* =================================================
              PROJETOS
              ================================================= */}

          <HeroBalloon
            href="#projetos"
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
              CONTATO
              ================================================= */}

          <HeroBalloon
            href="#contratar"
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
        href="#projetos"
        onClick={(event) => {
          event.preventDefault();
          travelTo("blocks", "#projetos");
        }}
        className="
          absolute
          bottom-6
          left-1/2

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
