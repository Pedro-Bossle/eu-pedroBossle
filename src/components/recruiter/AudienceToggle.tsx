import { useLenis } from "lenis/react";
import { setAudience, useAudience } from "../../lib/audience";
import { useLanguage } from "../../i18n/LanguageContext";
import { track } from "../../lib/track";

/** "Quer me conhecer? ver portfólio" ⇄ "Tem um negócio? ver serviços". */
export default function AudienceToggle({ className = "" }: { className?: string }) {
  const audience = useAudience();
  const { locale } = useLanguage();
  const lenis = useLenis();
  const recruiter = audience === "recruiter";
  const flip = () => {
    const next = recruiter ? "client" : "recruiter";
    setAudience(next);
    track("audience_switch", { to: next });
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  };
  return (
    <button
      type="button"
      onClick={flip}
      className={`group inline-flex items-center gap-2 rounded-full border border-dashed border-black/25 bg-white/70 py-1.5 pr-3.5 pl-1.5 text-sm backdrop-blur transition hover:-translate-y-0.5 hover:border-black/60 dark:border-white/25 dark:bg-white/5 dark:hover:border-white/60 ${className}`}
    >
      <span className="grid size-7 place-items-center rounded-full bg-neutral-900 text-sm text-white dark:bg-white dark:text-neutral-900" aria-hidden>
        {recruiter ? "🛍" : "👋"}
      </span>
      <span>
        {recruiter
          ? locale === "pt"
            ? "Tem um negócio? "
            : "Own a business? "
          : locale === "pt"
            ? "Quer me conhecer? "
            : "Want to know me? "}
        <b className="font-semibold underline decoration-[#25d366] decoration-2 underline-offset-4">
          {recruiter ? (locale === "pt" ? "ver serviços" : "see services") : locale === "pt" ? "ver portfólio" : "see portfolio"}
        </b>
      </span>
      <span aria-hidden className="transition group-hover:translate-x-0.5">
        →
      </span>
    </button>
  );
}
