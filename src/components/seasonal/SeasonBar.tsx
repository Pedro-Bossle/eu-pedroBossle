/**
 * Barra de anúncio no topo (acima do menu). Some quando a pessoa fecha,
 * e volta se o texto mudar. Não aparece para recrutadores nem no currículo.
 */
import { useState } from "react";
import { useLenis } from "lenis/react";
import { useLocation, useNavigate } from "react-router";
import { useLanguage } from "../../i18n/LanguageContext";
import { useAudience } from "../../lib/audience";
import { useSeason } from "../../lib/seasonal/useSeason";
import { scrollToSection } from "../../lib/scrollToSection";
import { track } from "../../lib/track";
import { SEASON_LOOK } from "./look";

const KEY = "devbossle-season-bar-closed";


function readClosed(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "[]") as string[];
  } catch {
    return [];
  }
}

export default function SeasonBar() {
  const season = useSeason();
  const { locale } = useLanguage();
  const audience = useAudience();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const lenis = useLenis();
  const [closed, setClosed] = useState(readClosed);

  if (!season || !season.bar.enabled || audience === "recruiter" || pathname.startsWith("/curriculo")) return null;
  const text = season.bar.text[locale];
  if (!text) return null; // sem tradução: não mostra em inglês com texto em português
  const key = `${season.slug}|${text}`;
  if (closed.includes(key)) return null;

  const cta = season.bar.cta[locale];
  const link = season.bar.link;
  const { site, Icon } = SEASON_LOOK[season.slug];
  const { bar, cta: ctaCls } = site;

  const close = () => {
    const next = [...closed.filter((k) => k.startsWith(`${season.slug}|`) === false), key].slice(-10);
    setClosed(next);
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* sem armazenamento: fecha só nesta visita */
    }
  };

  const go = (e: React.MouseEvent) => {
    track("season_bar_click", { theme: season.slug });
    if (!link.startsWith("#")) return;
    e.preventDefault();
    if (pathname === "/") scrollToSection(link, lenis, 1.2);
    else navigate("/", { state: { section: link.slice(1) } });
  };

  return (
    <div role="region" aria-label={locale === "pt" ? "Aviso" : "Announcement"} className={`season-bar relative z-[41] print:hidden ${bar}`}>
      <div className="mx-auto flex max-w-6xl items-center justify-center gap-x-3 gap-y-1.5 py-2 pr-11 pl-4 text-[13px] leading-snug font-semibold sm:pr-12 sm:text-sm">
        <span className="flex min-w-0 items-center gap-2 text-left sm:text-center">
          <Icon className="h-5 w-5 shrink-0" />
          <span className="text-balance">{text}</span>
        </span>
        {cta && link ? (
          <a
            href={link.startsWith("#") ? `/${link}` : link}
            onClick={go}
            {...(link.startsWith("https://") ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className={`inline-flex min-h-8 shrink-0 items-center rounded-full px-3.5 text-[13px] font-bold whitespace-nowrap transition hover:brightness-110 ${ctaCls}`}
          >
            {cta}
          </a>
        ) : null}
      </div>
      <button
        type="button"
        onClick={close}
        aria-label={locale === "pt" ? "Fechar aviso" : "Close announcement"}
        className="absolute top-1/2 right-1.5 grid size-9 -translate-y-1/2 cursor-pointer place-items-center rounded-full text-lg opacity-80 transition hover:bg-white/10 hover:opacity-100"
      >
        ×
      </button>
    </div>
  );
}
