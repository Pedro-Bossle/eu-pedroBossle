import { useState } from "react";
import { Link } from "react-router";
import resumeData from "../data/resume.json";
import type { Resume } from "../types/resume";
import { useLanguage } from "../i18n/LanguageContext";
import { NICHES } from "../data/niches";
import { tr } from "../data/business";
import { OPEN_CONSENT } from "../lib/consent";

const resume = resumeData as Resume;

const INSTAGRAM_URL = "https://www.instagram.com/dev.bossle/";
const GITHUB_URL = "https://github.com/Pedro-Bossle";

function Footer() {
  const { t, locale } = useLanguage();
  const [allNiches, setAllNiches] = useState(false);

  const links = [
    {
      href: resume.linkedin,
      label: t.contact.linkedin,
      value: "pedro-bossle-sandi",
      external: true,
    },
    {
      href: GITHUB_URL,
      label: t.contact.github,
      value: "Pedro-Bossle",
      external: true,
    },
    {
      href: INSTAGRAM_URL,
      label: t.contact.instagram,
      value: "@dev.bossle",
      external: true,
    },
    {
      href: `mailto:${resume.email}`,
      label: t.contact.email,
      value: resume.email,
      external: false,
    },
  ] as const;

  return (
    <footer
      id="contato"
      className="
        scroll-mt-(--header-h) print:hidden
        border-t border-neutral-200/80
        dark:border-neutral-800
      "
    >
      <div
        className="
          mx-auto w-full max-w-5xl
          px-4 py-16
          sm:px-6 sm:py-20
          md:px-8
        "
      >
        <p className="text-sm font-medium uppercase tracking-widest opacity-60">
          {t.contact.eyebrow}
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight sm:text-3xl">
          {t.contact.title}
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed opacity-60">
          {t.contact.tagline} · Caxias do Sul, RS — Serra Gaúcha
        </p>

        <ul className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 sm:gap-x-12 sm:gap-y-8">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
                className="
                  group inline-flex flex-col gap-1
                  transition-opacity duration-200
                  hover:opacity-70
                "
              >
                <span className="text-xs font-medium uppercase tracking-[0.14em] opacity-70">
                  {link.label}
                </span>
                <span className="text-base font-medium tracking-tight sm:text-lg">
                  {link.value}
                </span>
              </a>
            </li>
          ))}

          <li>
            <Link
              to="/curriculo-virtual"
              className="
                group inline-flex flex-col gap-1
                transition-opacity duration-200
                hover:opacity-70
              "
            >
              <span className="text-xs font-medium uppercase tracking-[0.14em] opacity-70">
                {t.contact.resumeLink}
              </span>
              <span className="text-base font-medium tracking-tight sm:text-lg">
                /curriculo-virtual
              </span>
            </Link>
          </li>
        </ul>

        <nav aria-label={locale === "pt" ? "Sites por ramo" : "Sites by niche"} className="mt-10">
          <p className="text-xs font-medium tracking-[0.14em] uppercase opacity-70">{locale === "pt" ? "Sites por ramo" : "Sites by niche"}</p>
          <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-sm font-light">
            {NICHES.map((n, i) => (
              <li key={n.slug} className={!allNiches && i >= 4 ? "hidden md:list-item" : ""}>
                <Link to={`/site-para/${n.slug}`} className="underline-offset-4 opacity-80 hover:underline hover:opacity-100">
                  {locale === "pt" ? "Site para " : "Website for "}
                  {tr(n.label, locale)}
                </Link>
              </li>
            ))}
          </ul>
          {!allNiches ? (
            <button type="button" onClick={() => setAllNiches(true)} className="mt-2 cursor-pointer text-sm underline underline-offset-4 opacity-80 md:hidden">
              {locale === "pt" ? `+ ${NICHES.length - 4} ramos` : `+ ${NICHES.length - 4} more`}
            </button>
          ) : null}
        </nav>

        <nav
          aria-label="Links legais"
          className="mt-10 flex flex-wrap gap-x-6 gap-y-2 text-sm font-light"
        >
          <Link to="/estudos-de-caso" className="underline-offset-4 hover:underline">
            {t.cases.title}
          </Link>
          <Link to="/contato" className="underline-offset-4 hover:underline">
            {t.nav.contactPage}
          </Link>
          <Link to="/termos-de-uso" className="underline-offset-4 hover:underline">
            {t.legal.terms}
          </Link>
          <Link to="/politica-de-privacidade" className="underline-offset-4 hover:underline">
            {t.legal.privacy}
          </Link>
          <button type="button" onClick={() => window.dispatchEvent(new Event(OPEN_CONSENT))} className="cursor-pointer font-light underline-offset-4 hover:underline">
            {locale === "pt" ? "Preferências de cookies" : "Cookie preferences"}
          </button>
        </nav>

        <div
          className="
            mt-8 flex flex-col gap-3 border-t border-neutral-200/80 pt-6
            text-sm text-neutral-500
            dark:border-neutral-800 dark:text-neutral-400
            sm:flex-row sm:items-end sm:justify-between
          "
        >
          <div className="space-y-1">
            <p className="font-medium text-neutral-800 dark:text-neutral-200">
              .dev Bossle
            </p>
            <p className="font-light">
              {resume.city}
              <span className="mx-2 opacity-40" aria-hidden>
                ·
              </span>
              {t.contact.tagline}
            </p>
          </div>
          <p className="text-xs tracking-wide">
            © {new Date().getFullYear()} Pedro Bossle. {t.contact.copyright}
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
