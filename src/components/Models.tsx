import { useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { Link } from "react-router";
import { MODELS } from "../data/models";
import { useLanguage } from "../i18n/LanguageContext";
import SeasonDeco from "./seasonal/SeasonDeco";

function Models() {
  const { t, locale } = useLanguage();
  const lenis = useLenis();
  // 3 modelos sorteados a cada visita; o resto só no "ver mais"
  const [order] = useState(() => [...MODELS].sort(() => Math.random() - 0.5));
  const [all, setAll] = useState(false);
  // Celular: carrossel com todos. Tablet: grade 2×2 com 4. Computador: 3 por linha. Depois, "ver mais".
  const track = useRef<HTMLUListElement>(null);
  const [current, setCurrent] = useState(0);
  const pt = locale === "pt";

  const step = () => {
    const el = track.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return 0;
    return first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
  };
  const onScroll = () => {
    const el = track.current;
    const s = step();
    if (!el || !s) return;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    setCurrent(atEnd ? order.length - 1 : Math.round(el.scrollLeft / s));
  };
  const goTo = (i: number) => {
    const el = track.current;
    const target = el?.children[Math.max(0, Math.min(order.length - 1, i))] as HTMLElement | undefined;
    if (!el || !target) return;
    el.scrollTo({ left: target.offsetLeft - el.offsetLeft - 16, behavior: "smooth" });
  };
  const choose = (id: string) => {
    window.dispatchEvent(new CustomEvent("hire:model", { detail: id }));
    goHire();
  };

  const goHire = () => {
    if (lenis) lenis.scrollTo("#contratar", { duration: 1.1 });
    else document.getElementById("contratar")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="modelos"
      className="mx-auto w-full max-w-5xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8"
    >
      <p className="eyebrow text-sm font-medium uppercase tracking-widest opacity-60">
        {t.models.eyebrow}
      </p>
      <h2 className="season-over mt-2 max-w-2xl text-2xl font-semibold tracking-tight sm:text-3xl md:text-4xl">
        {t.models.title}
      </h2>
      <p className="mt-3 max-w-2xl text-base leading-relaxed opacity-70">
        {t.models.subtitle}
      </p>

      <ul
        ref={track}
        onScroll={onScroll}
        aria-label={pt ? "Modelos de site" : "Website templates"}
        className="-mx-4 mt-8 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto overscroll-x-contain px-4 pt-1 pb-3 [scrollbar-width:none] sm:mx-0 sm:mt-10 sm:grid sm:snap-none sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:p-0 lg:grid-cols-3 [&::-webkit-scrollbar]:hidden"
      >
        {order.map((m, i) => {
          const item = t.models.items[m.id];
          return (
            <li
              key={m.id}
              className={`${!all && i >= 4 ? "sm:hidden" : !all && i === 3 ? "lg:hidden" : ""} flex w-[min(84%,340px)] shrink-0 snap-start flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5 transition duration-300 hover:-translate-y-1 hover:shadow-xl sm:w-auto dark:bg-[#1a1a1a] dark:shadow-none dark:ring-white/10`}
            >
              <Link
                to={`/modelos/${m.id}`}
                className="block overflow-hidden bg-neutral-100 dark:bg-neutral-900"
                aria-label={`${t.models.viewModel}: ${item.name}`}
              >
                <img
                  src={locale === "en" ? m.imageEn : m.image}
                  width={960}
                  height={600}
                  loading="lazy"
                  decoding="async"
                  alt={item.name}
                  className="aspect-8/5 w-full object-cover object-top transition-transform duration-500 hover:scale-[1.03]"
                />
              </Link>
              <div className="flex flex-1 flex-col gap-2.5 p-4 sm:gap-3">
                <div>
                  <p className="text-xs font-medium uppercase tracking-widest opacity-50">
                    {item.niche}
                  </p>
                  <h3 className="mt-1 text-lg font-semibold tracking-tight">{item.name}</h3>
                </div>
                <p className="line-clamp-3 text-sm leading-relaxed opacity-70 sm:line-clamp-none">{item.pitch}</p>
                <ul className="flex flex-wrap gap-1.5">
                  {item.features.map((f, fi) => (
                    <li
                      key={f}
                      className={`${fi >= 2 ? "hidden sm:block" : ""} rounded-md border border-black/8 bg-neutral-50 px-2 py-0.5 text-[11px] font-medium text-neutral-700 dark:border-white/10 dark:bg-white/5 dark:text-neutral-300`}
                    >
                      {f}
                    </li>
                  ))}
                </ul>
                <div className="mt-auto grid grid-cols-2 gap-2 pt-2 sm:flex sm:flex-wrap">
                  <Link
                    to={`/modelos/${m.id}`}
                    className="inline-flex min-h-11 items-center justify-center rounded-lg border border-black/15 px-2 text-[13px] font-medium whitespace-nowrap min-[380px]:text-sm sm:px-3 transition hover:border-neutral-900 sm:min-h-10 dark:border-white/15 dark:hover:border-neutral-300"
                  >
                    <span className="sm:hidden">{pt ? "Ver ao vivo" : "See it live"}</span>
                    <span className="hidden sm:inline">{t.models.viewModel}</span>
                  </Link>
                  <button
                    type="button"
                    onClick={() => choose(m.id)}
                    className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-neutral-900 whitespace-nowrap sm:min-h-10 bg-neutral-900 px-2 text-[13px] min-[380px]:text-sm sm:px-3 font-semibold text-white transition hover:opacity-90 dark:border-[#f9f9f9] dark:bg-[#f9f9f9] dark:text-neutral-900"
                  >
                    {t.models.wantModel}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <div className="mt-3 flex items-center gap-3 sm:hidden">
        <button
          type="button"
          onClick={() => goTo(current - 1)}
          disabled={current === 0}
          aria-label={pt ? "Modelo anterior" : "Previous template"}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-black/15 transition disabled:cursor-default disabled:opacity-30 dark:border-white/15"
        >
          <span aria-hidden>←</span>
        </button>
        <div className="min-w-0 flex-1">
          <div className="h-1 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
            <div
              className="h-full rounded-full bg-neutral-900 transition-[width] duration-300 dark:bg-white"
              style={{ width: `${((current + 1) / order.length) * 100}%` }}
            />
          </div>
          <p className="mt-1.5 text-center text-xs tabular-nums opacity-60" aria-live="polite">
            {current + 1} {pt ? "de" : "of"} {order.length} · {t.models.items[order[current].id].name}
          </p>
        </div>
        <button
          type="button"
          onClick={() => goTo(current + 1)}
          disabled={current === order.length - 1}
          aria-label={pt ? "Próximo modelo" : "Next template"}
          className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full border border-black/15 transition disabled:cursor-default disabled:opacity-30 dark:border-white/15"
        >
          <span aria-hidden>→</span>
        </button>
      </div>

      {!all && order.length > 3 ? (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="mt-6 hidden sm:inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border border-black/15 px-5 text-sm font-semibold transition hover:border-neutral-900 dark:border-white/15 dark:hover:border-neutral-300"
        >
          {/* Tablet mostra 4 (grade 2×2); computador mostra 3 */}
          <span className="lg:hidden">{locale === "pt" ? `Ver mais ${order.length - 4} modelos` : `See ${order.length - 4} more templates`}</span>
          <span className="hidden lg:inline">{locale === "pt" ? `Ver mais ${order.length - 3} modelos` : `See ${order.length - 3} more templates`}</span>
          <span aria-hidden>↓</span>
        </button>
      ) : null}

      <p className="mt-4 text-xs opacity-50">{t.models.sampleNote}</p>

      <div className="relative mt-14 flex flex-col items-start gap-4 rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5 dark:bg-[#1a1a1a] dark:shadow-none dark:ring-white/10 sm:flex-row sm:items-center sm:justify-between sm:p-8">
        <SeasonDeco slot="models-cta" />
        <div className="max-w-xl">
          <h3 className="text-xl font-semibold tracking-tight sm:text-2xl">{t.models.ctaTitle}</h3>
          <p className="mt-2 text-sm leading-relaxed opacity-70">{t.models.ctaText}</p>
        </div>
        <button
          type="button"
          onClick={goHire}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center rounded-lg border border-neutral-900 bg-neutral-900 px-5 text-sm font-semibold text-white transition hover:opacity-90 dark:border-[#f9f9f9] dark:bg-[#f9f9f9] dark:text-neutral-900"
        >
          {t.models.ctaButton}
        </button>
      </div>
    </section>
  );
}

export default Models;
