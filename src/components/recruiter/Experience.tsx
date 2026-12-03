import resumeData from "../../data/resume.json";
import type { Resume } from "../../types/resume";
import { useLanguage } from "../../i18n/LanguageContext";
import { tx } from "../../i18n/localize";
import { SectionHead } from "../sales/ui";

const resume = resumeData as Resume;

/** Linha do tempo: experiência e formação. */
export default function Experience() {
  const { locale } = useLanguage();
  // Do mais recente para o mais antigo; a ordem original desempata (sort é estável)
  const items = [
    ...resume.experience.map((e) => ({ kind: "work" as const, start: e.start ?? "", title: tx(e.title, locale), place: e.place, period: tx(e.period, locale), text: tx(e.summary, locale) })),
    ...resume.education.map((e) => ({ kind: "edu" as const, start: e.start ?? "", title: tx(e.title, locale), place: e.place, period: tx(e.period, locale), text: e.description ? tx(e.description, locale) : "" })),
  ].sort((a, b) => b.start.localeCompare(a.start));
  return (
    <section id="experiencia" className="mx-auto w-full max-w-5xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={locale === "pt" ? "Trajetória" : "Journey"} title={locale === "pt" ? "Experiência e formação" : "Experience and education"} deco />
      <ol className="relative mt-10 grid gap-6 border-l-2 border-black/10 pl-6 sm:pl-8 dark:border-white/10">
        {items.map((it) => (
          <li key={`${it.title}-${it.place}`} className="relative">
            <span
              className={`absolute top-1.5 -left-[33px] grid size-4 place-items-center rounded-full ring-4 ring-[#f9f9f9] sm:-left-[41px] dark:ring-[#121212] ${it.kind === "work" ? "bg-[#25d366]" : "bg-sky-400"}`}
              aria-hidden
            />
            <p className="text-xs font-medium tracking-widest uppercase opacity-50">
              {it.period} · {it.kind === "work" ? (locale === "pt" ? "trabalho" : "work") : locale === "pt" ? "formação" : "education"}
            </p>
            <h3 className="mt-1 text-lg font-semibold tracking-tight">{it.title}</h3>
            <p className="text-sm opacity-70">{it.place}</p>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed opacity-75">{it.text}</p>
          </li>
        ))}
      </ol>
      <a href="/curriculo-virtual" className="mt-8 inline-flex items-center gap-1 text-sm font-semibold underline decoration-[#25d366] decoration-2 underline-offset-4">
        {locale === "pt" ? "Currículo completo, cursos e certificados" : "Full résumé, courses and certificates"} →
      </a>
    </section>
  );
}
