import { useLocation } from "react-router";
import { useLanguage } from "../../i18n/LanguageContext";
import { WA_DEFAULT, tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { useAudience } from "../../lib/audience";
import { COPY } from "./copy";
import { WaIcon } from "./ui";
import SeasonDeco from "../seasonal/SeasonDeco";

/** Botão de WhatsApp fixo em todas as páginas públicas. */
export default function WhatsAppFab() {
  const { locale } = useLanguage();
  const label = tr(COPY.fab, locale);
  const audience = useAudience();
  const { pathname } = useLocation();
  if (audience === "recruiter" || pathname.startsWith("/curriculo")) return null;
  return (
    <a
      href={waLink(tr(WA_DEFAULT, locale))}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() => track("whatsapp_click", { place: "fab" })}
      aria-label={label}
      className="wa-fab group fixed right-4 bottom-20 z-50 flex items-center rounded-full bg-[#25d366] p-3.5 text-[#06301a] shadow-[0_10px_30px_-8px_rgb(37_211_102/0.7)] transition hover:-translate-y-0.5 hover:brightness-105 sm:right-6 sm:bottom-24 print:hidden"
    >
      <WaIcon className="size-6" />
      <SeasonDeco slot="fab" />
      <span className="max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-[max-width,margin] duration-300 group-hover:ml-2 group-hover:max-w-60 group-focus-visible:ml-2 group-focus-visible:max-w-60">{label}</span>
    </a>
  );
}
