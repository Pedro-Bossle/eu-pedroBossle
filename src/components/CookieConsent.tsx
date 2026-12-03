import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useLanguage } from "../i18n/LanguageContext";
import SeasonDeco from "./seasonal/SeasonDeco";
import { OPEN_CONSENT, getConsent, setConsent, type Consent } from "../lib/consent";

/** Aviso de cookies: aparece até a pessoa escolher; reabre pelo rodapé. */
export default function CookieConsent() {
  const { locale } = useLanguage();
  const [open, setOpen] = useState(() => typeof window !== "undefined" && getConsent() === null);

  useEffect(() => {
    const show = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT, show);
    return () => window.removeEventListener(OPEN_CONSENT, show);
  }, []);

  if (!open) return null;
  const pt = locale === "pt";
  const choose = (v: Consent) => {
    setConsent(v);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label={pt ? "Aviso de cookies" : "Cookie notice"}
      className="cookie-in fixed inset-x-3 bottom-3 z-[60] rounded-2xl bg-white p-4 shadow-[0_20px_60px_-20px_rgb(0_0_0/0.45)] ring-1 ring-black/10 sm:inset-x-auto sm:left-5 sm:bottom-5 sm:max-w-md sm:p-5 dark:bg-[#1a1a1a] dark:ring-white/10 print:hidden"
    >
      <p className="text-sm font-semibold">
        <span className="relative inline-block">
          🍪
          <SeasonDeco slot="cookie" />
        </span>{" "}
        {pt ? "Posso medir sua visita?" : "May I measure your visit?"}</p>
      <p className="mt-1.5 text-sm leading-relaxed opacity-75">
        {pt
          ? "Uso o Google Analytics para saber quais páginas ajudam mais e melhorar o site. Sem anúncios e sem vender dados. Você pode mudar quando quiser no rodapé. "
          : "I use Google Analytics to learn which pages help most and improve the site. No ads, no selling data. You can change this anytime in the footer. "}
        <Link to="/politica-de-privacidade" className="underline underline-offset-4">
          {pt ? "Política de Privacidade" : "Privacy Policy"}
        </Link>
      </p>
      <SeasonDeco slot="cookie-card" />
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-full bg-neutral-900 px-4 text-sm font-semibold text-white transition hover:opacity-90 sm:flex-none dark:bg-white dark:text-neutral-900"
        >
          {pt ? "Aceitar" : "Accept"}
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="inline-flex min-h-10 flex-1 cursor-pointer items-center justify-center rounded-full border border-black/15 px-4 text-sm font-medium transition hover:border-black/40 sm:flex-none dark:border-white/20 dark:hover:border-white/40"
        >
          {pt ? "Só o necessário" : "Essential only"}
        </button>
      </div>
    </div>
  );
}
