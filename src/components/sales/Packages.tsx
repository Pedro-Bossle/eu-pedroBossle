import { useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { MAINTENANCE, PACKAGES, brl, tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { COPY } from "./copy";
import { SectionHead, WaIcon, btnDark, btnLine, card } from "./ui";

const C = COPY.packages;

/** Pacotes com preço "a partir de", prazo e o que inclui. */
export default function Packages() {
  const { locale } = useLanguage();
  const [slide, setSlide] = useState(0);
  return (
    <section id="precos" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} text={tr(C.text, locale)} />
      {/* Celular: cartões deslizam de lado; computador: 3 colunas */}
      <ul
        className="-mx-4 mt-8 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pt-4 pb-3 [scrollbar-width:none] sm:-mx-6 sm:px-6 lg:mx-0 lg:mt-10 lg:grid lg:grid-cols-3 lg:gap-5 lg:overflow-visible lg:px-0"
        onScroll={(e) => {
          const el = e.currentTarget;
          const w = (el.firstElementChild as HTMLElement | null)?.offsetWidth ?? el.clientWidth;
          setSlide(Math.round(el.scrollLeft / (w + 16)));
        }}
      >
        {PACKAGES.map((p) => (
          <li
            key={p.id}
            className={`relative flex w-[84%] shrink-0 snap-center flex-col gap-5 p-6 sm:w-[60%] sm:p-7 lg:w-auto ${card} ${p.highlight ? "ring-2 ring-neutral-900 lg:-translate-y-3 dark:ring-white" : ""}`}
          >
            {p.highlight ? (
              <span className="absolute -top-3 left-6 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900">{tr(C.popular, locale)}</span>
            ) : null}
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{tr(p.name, locale)}</h3>
              <p className="mt-1 text-sm leading-relaxed opacity-70">{tr(p.for, locale)}</p>
            </div>
            <div className={`rounded-2xl p-4 ${p.highlight ? "bg-neutral-900 text-white dark:bg-white dark:text-neutral-900" : "bg-[#25d366]/12"}`}>
              {p.from ? (
                <span className={`inline-block rounded-full px-3 py-1 text-sm font-extrabold tracking-wide uppercase ${p.highlight ? "bg-[#25d366] text-[#06301a]" : "bg-[#25d366] text-[#06301a]"}`}>
                  {tr(C.from, locale)}
                </span>
              ) : null}
              <span className="mt-2 block text-5xl font-black tracking-tight tabular-nums">{p.from ? brl(p.from) : tr(C.consult, locale)}</span>
              <span className={`mt-1 block text-sm ${p.highlight ? "opacity-75" : "opacity-60"}`}>{tr(p.deadline, locale)}</span>
            </div>
            <ul className="grid gap-2.5 text-sm">
              {p.items.map((it) => (
                <li key={it.pt} className="flex gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#25d366]/15 text-[11px] font-bold text-[#128c4a] dark:text-[#4be08a]" aria-hidden>
                    ✓
                  </span>
                  <span className="leading-snug opacity-85">{tr(it, locale)}</span>
                </li>
              ))}
              {p.excludes.map((it) => (
                <li key={it.pt} className="flex gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-red-500/12 text-[11px] font-bold text-red-600 dark:text-red-400" aria-hidden>
                    ✕
                  </span>
                  <span className="leading-snug line-through decoration-black/25 opacity-50 dark:decoration-white/30">{tr(it, locale)}</span>
                </li>
              ))}
            </ul>
            <a
              href={waLink(locale === "pt" ? `Oi, Pedro! Vim pelo site e tenho interesse no pacote "${p.name.pt}".` : `Hi Pedro! I'm interested in the "${p.name.en}" package.`)}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => track("whatsapp_click", { place: "package", package: p.id })}
              className={`mt-auto ${p.highlight ? btnDark : btnLine}`}
            >
              <WaIcon className="size-4" />
              {tr(C.want, locale)}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex justify-center gap-1.5 lg:hidden" aria-hidden>
        {PACKAGES.map((p, i) => (
          <span key={p.id} className={`h-1.5 rounded-full transition-all duration-300 ${slide === i ? "w-6 bg-neutral-900 dark:bg-white" : "w-1.5 bg-black/20 dark:bg-white/25"}`} />
        ))}
      </div>
      <div className={`mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${card}`}>
        <div className="max-w-2xl">
          <p className="text-xs tracking-widest uppercase opacity-50">{tr(C.optional, locale)}</p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight">{tr(MAINTENANCE.name, locale)}</h3>
          <p className="mt-1 text-sm leading-relaxed opacity-70">{tr(MAINTENANCE.text, locale)}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="inline-block rounded-full bg-[#25d366] px-3 py-1 text-xs font-extrabold tracking-wide text-[#06301a] uppercase">{tr(C.from, locale)}</span>
          <span className="mt-1 block text-3xl font-black tabular-nums">
            {brl(MAINTENANCE.from)}
            <span className="text-base font-medium opacity-60">{tr(C.perMonth, locale)}</span>
          </span>
        </p>
      </div>
    </section>
  );
}
