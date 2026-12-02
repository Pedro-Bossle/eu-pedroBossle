import { useEffect } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { FAQ, WA_DEFAULT, tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { COPY } from "./copy";
import { SectionHead, WaIcon, btnWa } from "./ui";

const C = COPY.faq;

/** Perguntas frequentes (com dados estruturados para o Google). */
export default function Faq() {
  const { locale } = useLanguage();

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

  return (
    <section id="duvidas" className="mx-auto w-full max-w-4xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} />
      <div className="mt-8 divide-y divide-black/10 border-y border-black/10 dark:divide-white/10 dark:border-white/10">
        {FAQ.map((f) => (
          <details key={f.q.pt} className="group py-1">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-base font-medium tracking-tight sm:text-lg [&::-webkit-details-marker]:hidden">
              {tr(f.q, locale)}
              <span className="grid size-8 shrink-0 place-items-center rounded-full border border-black/15 text-lg transition-transform group-open:rotate-45 dark:border-white/20" aria-hidden>
                +
              </span>
            </summary>
            <p className="max-w-3xl pb-5 text-sm leading-relaxed opacity-75 sm:text-base">{tr(f.a, locale)}</p>
          </details>
        ))}
      </div>
      <div className="mt-8 flex flex-wrap items-center gap-4">
        <p className="opacity-70">{tr(C.more, locale)}</p>
        <a href={waLink(tr(WA_DEFAULT, locale))} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "faq" })} className={btnWa}>
          <WaIcon className="size-4" />
          WhatsApp
        </a>
      </div>
    </section>
  );
}
