import { useLanguage } from "../../i18n/LanguageContext";
import { MAINTENANCE, PACKAGES, brl, tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { COPY } from "./copy";
import { SectionHead, WaIcon, btnDark, btnLine, card } from "./ui";

const C = COPY.packages;

/** Pacotes com preço "a partir de", prazo e o que inclui. */
export default function Packages() {
  const { locale } = useLanguage();
  return (
    <section id="precos" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} text={tr(C.text, locale)} />
      <ul className="mt-10 grid gap-5 lg:grid-cols-3">
        {PACKAGES.map((p) => (
          <li
            key={p.id}
            className={`relative flex flex-col gap-5 p-6 sm:p-7 ${card} ${p.highlight ? "ring-2 ring-neutral-900 lg:-translate-y-3 dark:ring-white" : ""}`}
          >
            {p.highlight ? (
              <span className="absolute -top-3 left-6 rounded-full bg-neutral-900 px-3 py-1 text-xs font-semibold text-white dark:bg-white dark:text-neutral-900">{tr(C.popular, locale)}</span>
            ) : null}
            <div>
              <h3 className="text-xl font-semibold tracking-tight">{tr(p.name, locale)}</h3>
              <p className="mt-1 text-sm leading-relaxed opacity-70">{tr(p.for, locale)}</p>
            </div>
            <p>
              <span className="block text-xs tracking-widest uppercase opacity-50">{p.from ? tr(C.from, locale) : ""}</span>
              <span className="text-4xl font-bold tracking-tight tabular-nums">{p.from ? brl(p.from) : tr(C.consult, locale)}</span>
              <span className="mt-1 block text-sm opacity-60">{tr(p.deadline, locale)}</span>
            </p>
            <ul className="grid gap-2.5 text-sm">
              {p.items.map((it) => (
                <li key={it.pt} className="flex gap-2.5">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-[#25d366]/15 text-[11px] font-bold text-[#128c4a] dark:text-[#4be08a]" aria-hidden>
                    ✓
                  </span>
                  <span className="leading-snug opacity-85">{tr(it, locale)}</span>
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
      <div className={`mt-6 flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6 ${card}`}>
        <div className="max-w-2xl">
          <p className="text-xs tracking-widest uppercase opacity-50">{tr(C.optional, locale)}</p>
          <h3 className="mt-1 text-lg font-semibold tracking-tight">{tr(MAINTENANCE.name, locale)}</h3>
          <p className="mt-1 text-sm leading-relaxed opacity-70">{tr(MAINTENANCE.text, locale)}</p>
        </div>
        <p className="shrink-0 text-right">
          <span className="block text-xs tracking-widest uppercase opacity-50">{tr(C.from, locale)}</span>
          <span className="text-2xl font-bold tabular-nums">{brl(MAINTENANCE.from)}</span>
          <span className="opacity-60">{tr(C.perMonth, locale)}</span>
        </p>
      </div>
    </section>
  );
}
