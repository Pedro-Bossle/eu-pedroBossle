import { useState } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { CALC_BASE, CALC_EXTRAS, MAINTENANCE, PACKAGES, brl, calcRange, tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { COPY } from "./copy";
import { SectionHead, WaIcon, btnWa, card } from "./ui";

const C = COPY.calc;

/** Calculadora: tipo + recursos → faixa de preço → pedido pronto no WhatsApp. */
export default function Calculator() {
  const { locale } = useLanguage();
  const [base, setBase] = useState("site");
  const [extras, setExtras] = useState<string[]>([]);
  const [care, setCare] = useState(true);

  const b = CALC_BASE.find((x) => x.id === base)!;
  const chosen = CALC_EXTRAS.filter((x) => extras.includes(x.id));
  const total = b.price + chosen.reduce((s, x) => s + x.price, 0);
  const [lo, hi] = calcRange(total);
  const deadline = PACKAGES.find((p) => p.id === base)?.deadline;

  const message =
    locale === "pt"
      ? [
          "Oi, Pedro! Montei na calculadora do site:",
          `• ${tr(b.label, locale)}`,
          ...chosen.map((x) => `• ${tr(x.label, locale)}`),
          care ? `• ${tr(MAINTENANCE.name, locale)}` : "",
          `Estimativa: ${brl(lo)} a ${brl(hi)}. Podemos conversar?`,
        ]
      : [
          "Hi Pedro! I built this on your site's calculator:",
          `• ${tr(b.label, locale)}`,
          ...chosen.map((x) => `• ${tr(x.label, locale)}`),
          care ? `• ${tr(MAINTENANCE.name, locale)}` : "",
          `Estimate: ${brl(lo)} to ${brl(hi)}. Can we talk?`,
        ];

  const toggle = (id: string) => setExtras((l) => (l.includes(id) ? l.filter((x) => x !== id) : [...l, id]));

  return (
    <section id="calculadora" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} text={tr(C.text, locale)} />
      <div className="mt-10 grid items-start gap-6 lg:grid-cols-[1fr_360px]">
        <div className="grid gap-8">
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">{tr(C.base, locale)}</legend>
            <div className="grid gap-3 sm:grid-cols-3">
              {CALC_BASE.map((o) => (
                <label
                  key={o.id}
                  className={`flex cursor-pointer flex-col gap-1 rounded-2xl border-2 p-4 transition ${base === o.id ? "border-neutral-900 bg-white dark:border-white dark:bg-[#1a1a1a]" : "border-black/10 hover:border-black/30 dark:border-white/10 dark:hover:border-white/30"}`}
                >
                  <input type="radio" name="calc-base" value={o.id} checked={base === o.id} onChange={() => setBase(o.id)} className="sr-only" />
                  <span className="text-sm font-semibold leading-snug">{tr(o.label, locale)}</span>
                  <span className="text-xs opacity-60">
                    {tr(COPY.packages.from, locale)} {brl(o.price)}
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-3 text-sm font-semibold">{tr(C.extras, locale)}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {CALC_EXTRAS.map((o) => {
                const on = extras.includes(o.id);
                return (
                  <label key={o.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-3 transition ${on ? "border-neutral-900 bg-white dark:border-white dark:bg-[#1a1a1a]" : "border-black/10 hover:border-black/30 dark:border-white/10 dark:hover:border-white/30"}`}>
                    <input type="checkbox" checked={on} onChange={() => toggle(o.id)} className="mt-0.5 size-4 accent-neutral-900 dark:accent-white" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium leading-snug">{tr(o.label, locale)}</span>
                      {o.hint ? <span className="block text-xs opacity-60">{tr(o.hint, locale)}</span> : null}
                    </span>
                    <span className="shrink-0 text-xs tabular-nums opacity-60">+{brl(o.price)}</span>
                  </label>
                );
              })}
            </div>
            <label className="mt-4 flex cursor-pointer items-center gap-3 text-sm">
              <input type="checkbox" checked={care} onChange={(e) => setCare(e.target.checked)} className="size-4 accent-neutral-900 dark:accent-white" />
              {tr(C.care, locale)} <span className="opacity-60">({tr(COPY.packages.from, locale)} {brl(MAINTENANCE.from)}{tr(COPY.packages.perMonth, locale)})</span>
            </label>
          </fieldset>
        </div>

        <aside className={`sticky top-24 p-6 ${card}`} aria-live="polite">
          <p className="text-sm font-medium tracking-widest uppercase opacity-60">{tr(C.estimate, locale)}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight tabular-nums sm:text-4xl">
            {brl(lo)} <span className="text-xl font-medium opacity-50">–</span> {brl(hi)}
          </p>
          {care ? (
            <p className="mt-1 text-sm opacity-70">
              + {brl(MAINTENANCE.from)}
              {tr(COPY.packages.perMonth, locale)} ({tr(MAINTENANCE.name, locale).toLowerCase()})
            </p>
          ) : null}
          {deadline ? (
            <p className="mt-4 text-sm">
              <span className="opacity-60">{tr(C.deadline, locale)}:</span> {tr(deadline, locale)}
            </p>
          ) : null}
          <ul className="mt-4 grid gap-1 border-t border-black/10 pt-4 text-sm dark:border-white/10">
            <li className="flex justify-between gap-3">
              <span className="opacity-75">{tr(b.label, locale)}</span>
              <span className="tabular-nums">{brl(b.price)}</span>
            </li>
            {chosen.map((x) => (
              <li key={x.id} className="flex justify-between gap-3">
                <span className="opacity-75">{tr(x.label, locale)}</span>
                <span className="tabular-nums">+{brl(x.price)}</span>
              </li>
            ))}
          </ul>
          <a
            href={waLink(message.filter(Boolean).join("\n"))}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("lead_calculator", { base, extras: extras.join(","), value: lo })}
            className={`mt-6 w-full ${btnWa}`}
          >
            <WaIcon className="size-4" />
            {tr(C.send, locale)}
          </a>
        </aside>
      </div>
    </section>
  );
}
