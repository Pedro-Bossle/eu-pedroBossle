import {
  useEffect,
  useId,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from "react";
import { useLenis } from "lenis/react";
import { Link, useLocation } from "react-router";
import { flushSync } from "react-dom";
import { useLanguage } from "../i18n/LanguageContext";
import { WA_DEFAULT, tr, waLink } from "../data/business";
import { track } from "../lib/track";
import { WaIcon } from "./sales/ui";
import { useAudience } from "../lib/audience";
import { scrollToSection } from "../lib/scrollToSection";
import AudienceToggle from "./recruiter/AudienceToggle";
import SeasonDeco from "./seasonal/SeasonDeco";
import type { Locale } from "../i18n/localize";

const TOP_SCROLL_THRESHOLD = 48;
const DESKTOP_MQ = "(min-width: 1024px)";

const NAV_LINKS = [
  { hash: "projetos", label: { pt: "Projetos", en: "Work" } },
  { hash: "modelos", label: { pt: "Modelos", en: "Templates" } },
  { hash: "diagnostico", label: { pt: "Diagnóstico grátis", en: "Free check-up" } },
  { hash: "contratar", label: { pt: "Marcar conversa", en: "Book a chat" } },
] as const;

const RECRUITER_LINKS = [
  { hash: "projetos", label: { pt: "Projetos", en: "Projects" } },
  { hash: "experiencia", label: { pt: "Experiência", en: "Experience" } },
  { hash: "stack", label: { pt: "Stack", en: "Stack" } },
  { hash: "contato", label: { pt: "Contato", en: "Contact" } },
] as const;

function LangButton({
  code,
  label,
  ariaLabel,
  active,
  onSelect,
}: {
  code: Locale;
  label: string;
  ariaLabel: string;
  active: boolean;
  onSelect: (code: Locale) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onSelect(code)}
      aria-label={`${label} — ${ariaLabel}`}
      aria-pressed={active}
      className={`cursor-pointer text-xs font-medium tracking-wide transition-opacity sm:text-sm ${
        active ? "opacity-100" : "opacity-65 hover:opacity-90"
      }`}
    >
      {label}
    </button>
  );
}

function SectionLink({
  hash,
  className,
  children,
  onClick,
}: {
  hash: string;
  className?: string;
  children: ReactNode;
  onClick?: () => void;
}) {
  const { pathname } = useLocation();
  const lenis = useLenis();
  const href = `#${hash}`;

  if (pathname === "/") {
    // Seções montam sob demanda: pede para montar, espera aparecer e rola
    const go = (e: MouseEvent<HTMLAnchorElement>) => {
      e.preventDefault();
      onClick?.();
      scrollToSection(hash, lenis);
    };
    return (
      <a href={href} className={className} onClick={go}>
        {children}
      </a>
    );
  }

  return (
    <Link to="/" state={{ section: hash }} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}

function Nav() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const { locale, setLocale, t } = useLanguage();
  const recruiter = useAudience() === "recruiter";
  const [isBouncing, setIsBouncing] = useState(false);
  const [heroInView, setHeroInView] = useState(true);
  const [atPageTop, setAtPageTop] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dark, setDark] = useState(false);
  const [spin, setSpin] = useState(0);
  const menuId = useId();
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const onHero = isHome ? heroInView : atPageTop;

  const handleAnimationEnd = () => {
    setIsBouncing(false);
  };

  const closeMenu = () => setMenuOpen(false);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);

  useEffect(() => {
    closeMenu();
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenuOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  useEffect(() => {
    if (!isHome) return;

    const hero = document.getElementById("inicio");
    if (!hero) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setHeroInView(entry.isIntersecting);
      },
      { threshold: 0.35 },
    );

    observer.observe(hero);
    return () => observer.disconnect();
  }, [isHome, pathname]);

  useLenis((instance) => {
    if (isHome) return;
    const atTop = instance.scroll < TOP_SCROLL_THRESHOLD;
    setAtPageTop((prev) => (prev === atTop ? prev : atTop));
  });

  useEffect(() => {
    const header = document.getElementById("site-header");
    if (!header) return;

    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty(
        "--header-h",
        `${header.getBoundingClientRect().height}px`,
      );
    };

    updateHeaderHeight();
    const resizeObserver = new ResizeObserver(updateHeaderHeight);
    resizeObserver.observe(header);
    return () => resizeObserver.disconnect();
  }, [onHero, menuOpen]);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_MQ);
    const onChange = () => {
      if (mq.matches) closeMenu();
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMenu();
        menuButtonRef.current?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const toggleDarkMode = (event: MouseEvent<HTMLButtonElement>) => {
    const button = event.currentTarget;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const root = document.documentElement;
    // Raio até o canto mais longe: o círculo cobre a tela toda
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty("--theme-x", `${x}px`);
    root.style.setProperty("--theme-y", `${y}px`);
    root.style.setProperty("--theme-r", `${Math.ceil(r)}px`);
    setSpin((n) => n + 1);

    const apply = () => {
      const next = !root.classList.contains("dark");
      root.classList.toggle("dark", next);
      flushSync(() => setDark(next));
    };
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduce) {
      // Sem View Transitions: cores mudam com um fade suave
      root.classList.add("theme-fade");
      apply();
      window.setTimeout(() => root.classList.remove("theme-fade"), 500);
      return;
    }
    root.classList.add("theme-switching");
    const t = document.startViewTransition(apply);
    void t.finished.finally(() => root.classList.remove("theme-switching"));
  };

  const linkClass =
    "text-gray-600 transition-colors duration-200 hover:text-gray-950 dark:text-neutral-300 dark:hover:text-white";

  const menuLinkClass = `${linkClass} block py-3 text-base font-light`;

  const langSwitcher = (
    <div
      className="flex items-center gap-1.5"
      role="group"
      aria-label="Language"
    >
      <LangButton
        code="pt"
        label={t.nav.langPt}
        ariaLabel={t.nav.switchToPt}
        active={locale === "pt"}
        onSelect={setLocale}
      />
      <span className="text-xs opacity-30" aria-hidden>
        /
      </span>
      <LangButton
        code="en"
        label={t.nav.langEn}
        ariaLabel={t.nav.switchToEn}
        active={locale === "en"}
        onSelect={setLocale}
      />
    </div>
  );

  return (
    <header
      id="site-header"
      className={`
        sticky top-0 z-40 print:hidden
        transition-all duration-300 ease-out
        ${
          onHero
            ? "border-b border-b-gray-200 bg-[#F3F4F6] py-3 dark:border-b-gray-800 dark:bg-[#151515]"
            : "border-b border-b-gray-200/80 bg-[#F3F4F6] py-4 shadow-sm dark:border-b-gray-800 dark:bg-[#151515] sm:py-5"
        }
      `}
    >
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 md:px-8">
        <Link
          to="/"
          className={`flex min-w-0 items-center transition-all duration-300 ${
            onHero ? "gap-1.5 sm:gap-2" : "gap-2 sm:gap-2.5"
          }`}
          onMouseEnter={() => setIsBouncing(true)}
          onClick={closeMenu}
        >
          <span
            className={`shrink-0 rounded-full bg-red-500 transition-all duration-300 ${
              onHero ? "h-2.5 w-2.5 sm:h-3 sm:w-3" : "h-3.5 w-3.5 sm:h-4 sm:w-4"
            } ${isBouncing ? "animate-[bounce-dot_0.6s_ease-in-out]" : ""}`}
          />
          <span
            className={`shrink-0 rounded-full bg-yellow-500 transition-all duration-300 ${
              onHero ? "h-2.5 w-2.5 sm:h-3 sm:w-3" : "h-3.5 w-3.5 sm:h-4 sm:w-4"
            } ${isBouncing ? "animate-[bounce-dot_0.6s_ease-in-out_0.1s]" : ""}`}
          />
          <span
            onAnimationEnd={handleAnimationEnd}
            className={`relative shrink-0 rounded-full bg-green-500 transition-all duration-300 ${
              onHero ? "h-2.5 w-2.5 sm:h-3 sm:w-3" : "h-3.5 w-3.5 sm:h-4 sm:w-4"
            } ${isBouncing ? "animate-[bounce-dot_0.6s_ease-in-out_0.2s]" : ""}`}
         >
            <SeasonDeco slot="logo" />
          </span>
          <span
            className={`ml-2 truncate font-bold transition-[font-size] duration-300 sm:ml-3 ${
              onHero ? "text-lg" : "text-xl sm:text-2xl"
            }`}
          >
            .dev Bossle
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3 lg:gap-5">
          <nav
            className="hidden items-center gap-5 font-light lg:flex xl:gap-8"
            aria-label="Primary"
          >
            {(recruiter ? RECRUITER_LINKS : NAV_LINKS).map((item) => (
              <SectionLink key={item.hash} hash={item.hash} className={linkClass}>
                {tr(item.label, locale)}
              </SectionLink>
            ))}
          </nav>

          <a
            href={waLink(tr(WA_DEFAULT, locale))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { place: "nav" })}
            className={`${recruiter ? "!hidden" : ""} hidden items-center gap-1.5 rounded-full bg-[#25d366] px-3.5 py-1.5 text-sm font-semibold text-[#06301a] transition hover:brightness-105 md:inline-flex`}
          >
            <WaIcon className="size-4" />
            {locale === "pt" ? "Orçamento" : "Quote"}
          </a>

          {langSwitcher}

          <button type="button" id="modeToggle" onClick={toggleDarkMode} aria-label={dark ? t.nav.lightMode : t.nav.darkMode}>
            <img
              key={spin}
              src={`${import.meta.env.BASE_URL}${dark ? "sun.png" : "moon.png"}`}
              width={28}
              height={28}
              decoding="async"
              fetchPriority="low"
              className={`cursor-pointer transition-[width] duration-300 ${spin ? "theme-icon-spin" : ""} ${
                onHero ? "w-5 sm:w-6" : "w-6 sm:w-7"
              }`}
              alt={dark ? t.nav.lightMode : t.nav.darkMode}
            />
          </button>

          <button
            ref={menuButtonRef}
            type="button"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-neutral-800 transition-colors hover:bg-black/5 lg:hidden dark:text-neutral-100 dark:hover:bg-white/10"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? t.nav.closeMenu : t.nav.openMenu}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span className="relative block h-3.5 w-5" aria-hidden>
              <span
                className={`absolute left-0 block h-0.5 w-full bg-current transition-all duration-200 ${
                  menuOpen ? "top-1.5 rotate-45" : "top-0"
                }`}
              />
              <span
                className={`absolute left-0 top-1.5 block h-0.5 w-full bg-current transition-opacity duration-200 ${
                  menuOpen ? "opacity-0" : "opacity-100"
                }`}
              />
              <span
                className={`absolute left-0 block h-0.5 w-full bg-current transition-all duration-200 ${
                  menuOpen ? "top-1.5 -rotate-45" : "top-3"
                }`}
              />
            </span>
          </button>
        </div>
      </div>

      {menuOpen ? (
        <div
          id={menuId}
          className="mobile-menu max-h-[calc(100dvh-64px)] overflow-y-auto border-t border-gray-200/80 lg:hidden dark:border-gray-800"
        >
          <nav
            className="mx-auto flex max-w-6xl flex-col px-4 py-2 sm:px-6 md:px-8"
            aria-label="Mobile"
          >
            {(recruiter ? RECRUITER_LINKS : NAV_LINKS).map((item) => (
              <SectionLink
                key={item.hash}
                hash={item.hash}
                className={`${menuLinkClass} flex min-h-12 items-center justify-between border-b border-black/5 dark:border-white/5`}
                onClick={closeMenu}
              >
                <span>{tr(item.label, locale)}</span>
                <span aria-hidden className="opacity-40">→</span>
              </SectionLink>
            ))}
            <div className="flex flex-col gap-3 py-4">
              {!recruiter ? (
                <a
                  href={waLink(tr(WA_DEFAULT, locale))}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => {
                    track("whatsapp_click", { place: "mobile_menu" });
                    closeMenu();
                  }}
                  className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#25d366] text-base font-semibold text-[#06301a]"
                >
                  <WaIcon className="size-5" />
                  {locale === "pt" ? "Pedir orçamento no WhatsApp" : "Get a quote on WhatsApp"}
                </a>
              ) : null}
              <span onClickCapture={closeMenu} className="flex justify-center">
                <AudienceToggle />
              </span>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}

export default Nav;
