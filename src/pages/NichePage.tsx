import { lazy, Suspense } from "react";
import { Link, useParams } from "react-router";
import { MODELS } from "../data/models";
import { NICHES, nicheBySlug } from "../data/niches";
import { tr, waLink } from "../data/business";
import { useLanguage } from "../i18n/LanguageContext";
import { track } from "../lib/track";
import { COPY } from "../components/sales/copy";
import { WaIcon, btnLine, btnWa, card } from "../components/sales/ui";
import NotFound from "./NotFound";

const Packages = lazy(() => import("../components/sales/Packages"));
const Process = lazy(() => import("../components/sales/Process"));
const Faq = lazy(() => import("../components/sales/Faq"));
const Diagnostico = lazy(() => import("../components/sales/Diagnostico"));

const C = COPY.niche;

/** "Site para barbearia em Caxias do Sul": modelo do ramo + dores + preços + passos. */
export default function NichePage() {
  const { slug } = useParams();
  const { t, locale } = useLanguage();
  const niche = nicheBySlug(slug);
  if (!niche) return <NotFound />;
  const model = MODELS.find((m) => m.id === niche.model)!;
  const item = t.models.items[niche.model];
  const label = tr(niche.label, locale);
  const msg =
    locale === "pt" ? `Oi, Pedro! Tenho ${label.replace(/s e .*$|s$/, "")} e quero um site como o modelo "${item.name}".` : `Hi Pedro! I run a business in "${label}" and want a site like the "${item.name}" template.`;

  return (
    <>
      <section className="relative overflow-hidden px-4 pt-12 pb-16 sm:px-6 md:px-10 md:pt-20">
        <div className="mx-auto grid w-full max-w-6xl items-center gap-10 md:grid-cols-[1.05fr_1fr]">
          <div>
            <p className="text-xs font-medium tracking-widest uppercase opacity-60 sm:text-sm">{item.niche}</p>
            <h1 className="mt-3 text-4xl leading-[1.05] font-bold tracking-tight text-balance sm:text-5xl">
              {tr(C.eyebrow, locale)} {label} <span className="opacity-60">{tr(C.in, locale)}</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed opacity-70 md:text-lg">{item.pitch}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href={waLink(msg)} target="_blank" rel="noopener noreferrer" onClick={() => track("whatsapp_click", { place: "niche", niche: niche.slug })} className={btnWa}>
                <WaIcon className="size-5" />
                {tr(COPY.hero.cta, locale)}
              </a>
              <Link to={`/modelos/${model.id}`} className={btnLine}>
                {tr(C.seeModel, locale)} →
              </Link>
            </div>
          </div>
          <Link to={`/modelos/${model.id}`} className={`group block overflow-hidden ${card}`} aria-label={`${tr(C.seeModel, locale)}: ${item.name}`}>
            <img
              src={locale === "en" ? model.imageEn : model.image}
              width={960}
              height={600}
              alt={item.name}
              className="aspect-8/5 w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
            />
          </Link>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl px-4 pb-6 sm:px-6 md:px-8">
        <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">{tr(C.included, locale)}</h2>
        <ul className="mt-8 grid gap-5 md:grid-cols-3">
          {niche.wins.map((w, i) => (
            <li key={w.pt} className={`p-6 ${card}`}>
              <span className="grid size-9 place-items-center rounded-full bg-[#25d366]/15 text-sm font-bold text-[#128c4a] dark:text-[#4be08a]">{i + 1}</span>
              <p className="mt-4 leading-relaxed">{tr(w, locale)}</p>
            </li>
          ))}
        </ul>
        <ul className="mt-6 flex flex-wrap gap-2">
          {item.features.map((f) => (
            <li key={f} className="rounded-full border border-black/10 px-3 py-1 text-sm opacity-80 dark:border-white/15">
              {f}
            </li>
          ))}
        </ul>
      </section>

      <Suspense fallback={null}>
        <Packages />
        <Process />
        <Diagnostico />
        <Faq />
      </Suspense>

      <section className="mx-auto w-full max-w-6xl px-4 pb-20 sm:px-6 md:px-8">
        <h2 className="text-sm font-medium tracking-widest uppercase opacity-60">{tr(C.others, locale)}</h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {NICHES.filter((n) => n.slug !== niche.slug).map((n) => (
            <li key={n.slug}>
              <Link to={`/site-para/${n.slug}`} className="inline-block rounded-full border border-black/10 px-3 py-1.5 text-sm transition hover:border-neutral-900 dark:border-white/15 dark:hover:border-white">
                {tr(C.eyebrow, locale)} {tr(n.label, locale)}
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
