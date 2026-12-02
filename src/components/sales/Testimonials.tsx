import { useLanguage } from "../../i18n/LanguageContext";
import { TESTIMONIALS, tr } from "../../data/business";
import { SectionHead, card } from "./ui";

/** Depoimentos reais. Sem nenhum cadastrado em business.ts, a seção não aparece. */
export default function Testimonials() {
  const { locale } = useLanguage();
  if (!TESTIMONIALS.length) return null;
  return (
    <section id="depoimentos" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={locale === "pt" ? "Quem já tem site comigo" : "Clients"} title={locale === "pt" ? "O que os clientes dizem" : "What clients say"} />
      <ul className="mt-10 grid gap-5 md:grid-cols-3">
        {TESTIMONIALS.map((t) => (
          <li key={t.name} className={`flex flex-col gap-4 p-6 ${card}`}>
            <p className="text-[#febc2e]" aria-label="5 estrelas">★★★★★</p>
            <blockquote className="leading-relaxed opacity-85">“{tr(t.text, locale)}”</blockquote>
            <p className="mt-auto text-sm">
              <b>{t.name}</b> <span className="opacity-60">· {t.company}</span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
