import { useLanguage } from "../../i18n/LanguageContext";
import { GUARANTEES, STEPS, tr } from "../../data/business";
import { COPY } from "./copy";
import { SectionHead, card } from "./ui";

const C = COPY.process;

/** Como funciona (4 passos com prazo) + garantias. */
export default function Process() {
  const { locale } = useLanguage();
  return (
    <section id="como-funciona" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} />
      <ol className="relative mt-10 grid gap-5 md:grid-cols-4">
        <span aria-hidden className="absolute top-5 right-[12%] left-[12%] hidden border-t-2 border-dashed border-black/15 md:block dark:border-white/15" />
        {STEPS.map((s, i) => (
          <li key={s.title.pt} className="relative">
            <span className="relative grid size-10 place-items-center rounded-full bg-neutral-900 text-sm font-bold text-white dark:bg-white dark:text-neutral-900">{i + 1}</span>
            <h3 className="mt-4 text-lg font-semibold tracking-tight">{tr(s.title, locale)}</h3>
            <p className="mt-0.5 text-xs font-medium tracking-wide text-[#128c4a] uppercase dark:text-[#4be08a]">{tr(s.when, locale)}</p>
            <p className="mt-2 text-sm leading-relaxed opacity-70">{tr(s.text, locale)}</p>
          </li>
        ))}
      </ol>
      <div className={`mt-12 p-6 sm:p-8 ${card}`}>
        <p className="text-sm font-medium tracking-widest uppercase opacity-60">{tr(C.guarantee, locale)}</p>
        <ul className="mt-5 grid gap-6 md:grid-cols-3">
          {GUARANTEES.map((g) => (
            <li key={g.title.pt} className="flex gap-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#25d366]/15 text-[#128c4a] dark:text-[#4be08a]" aria-hidden>
                <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4" />
                </svg>
              </span>
              <span>
                <span className="block font-semibold tracking-tight">{tr(g.title, locale)}</span>
                <span className="mt-1 block text-sm leading-relaxed opacity-70">{tr(g.text, locale)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
