import { useState, type FormEvent } from "react";
import { useLanguage } from "../../i18n/LanguageContext";
import { tr, waLink } from "../../data/business";
import { track } from "../../lib/track";
import { COPY } from "./copy";
import { SectionHead, WaIcon, btnDark, btnLine, btnWa, card } from "./ui";

const C = COPY.diag;
type L = { pt: string; en: string };
type Check = { id: string; ok: boolean; weight: number; value?: string };
type Result = { url: string; score: number; checks: Check[]; socialOnly?: boolean; offline?: boolean };

/** O que cada verificação quer dizer para o dono do negócio. */
const LABELS: Record<string, { name: L; bad: L }> = {
  https: { name: { pt: "Cadeado de segurança (https)", en: "Security padlock (https)" }, bad: { pt: "O navegador avisa “não seguro” e o cliente desconfia.", en: "Browsers show “not secure” and customers distrust it." } },
  mobile: { name: { pt: "Feito para celular", en: "Mobile-friendly" }, bad: { pt: "No celular fica pequeno ou cortado; a maioria das visitas vem de lá.", en: "It looks tiny or cut off on phones, where most visits come from." } },
  speed: { name: { pt: "Velocidade", en: "Speed" }, bad: { pt: "Demora para abrir: metade das pessoas desiste depois de 3 segundos.", en: "Slow to load: half of visitors leave after 3 seconds." } },
  whatsapp: { name: { pt: "Botão de WhatsApp", en: "WhatsApp button" }, bad: { pt: "Não achei link para o WhatsApp: o cliente precisa copiar o número na mão.", en: "No WhatsApp link: customers have to copy the number by hand." } },
  phone: { name: { pt: "Telefone clicável", en: "Clickable phone" }, bad: { pt: "O telefone não liga com um toque.", en: "The phone number isn't tap-to-call." } },
  title: { name: { pt: "Título no Google", en: "Google title" }, bad: { pt: "O título que aparece no Google está faltando ou ruim.", en: "The title shown on Google is missing or weak." } },
  description: { name: { pt: "Descrição no Google", en: "Google description" }, bad: { pt: "Sem a frase que convence a pessoa a clicar no resultado.", en: "No sentence convincing people to click your result." } },
  local: { name: { pt: "Dados do negócio e mapa", en: "Business data and map" }, bad: { pt: "O Google não sabe com certeza onde e o que é o seu negócio.", en: "Google can't tell where and what your business is." } },
  share: { name: { pt: "Prévia ao compartilhar", en: "Share preview" }, bad: { pt: "Ao mandar o link no WhatsApp, não aparece foto nem resumo.", en: "Sharing the link on WhatsApp shows no image or summary." } },
  h1: { name: { pt: "Título principal na página", en: "Main page heading" }, bad: { pt: "A página não tem um título principal claro.", en: "The page has no clear main heading." } },
  alt: { name: { pt: "Fotos descritas", en: "Described photos" }, bad: { pt: "As fotos não têm descrição: o Google não entende o que mostram.", en: "Photos lack descriptions, so Google can't read them." } },
  analytics: { name: { pt: "Medição de visitas", en: "Visit tracking" }, bad: { pt: "Sem medir visitas, não dá para saber de onde vêm os clientes.", en: "Without tracking, you can't know where customers come from." } },
};

const tone = (s: number) => (s >= 80 ? "#16a34a" : s >= 55 ? "#d97706" : "#dc2626");

/** Diagnóstico grátis do site: ímã de contatos que termina no WhatsApp. */
export default function Diagnostico() {
  const { locale } = useLanguage();
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<Result | null>(null);

  const run = async (e: FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const res = await fetch("/api/orcamentos/public/diagnose", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Falha");
      setResult(data);
      track("diagnose_run", { score: data.score });
    } catch (err) {
      setError(err instanceof Error && err.message !== "Falha" ? err.message : locale === "pt" ? "Não consegui analisar agora. Tente de novo." : "Couldn't check right now. Try again.");
    } finally {
      setBusy(false);
    }
  };

  const bad = result?.checks.filter((c) => !c.ok) ?? [];
  const verdict = !result ? "" : result.score >= 80 ? tr(C.ok, locale) : result.score >= 55 ? tr(C.fix, locale) : tr(C.bad, locale);
  const host = result ? result.url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
  const waMsg = !result
    ? ""
    : locale === "pt"
      ? `Oi, Pedro! Fiz o diagnóstico grátis do site ${host} e deu nota ${result.score}/100.${bad.length ? ` Pontos a melhorar: ${bad.map((c) => LABELS[c.id]?.name.pt).join(", ")}.` : ""} Quero um plano para resolver.`
      : `Hi Pedro! I ran the free check on ${host} and got ${result.score}/100.${bad.length ? ` To improve: ${bad.map((c) => LABELS[c.id]?.name.en).join(", ")}.` : ""} I'd like a plan to fix it.`;

  return (
    <section id="diagnostico" className="mx-auto w-full max-w-6xl scroll-mt-(--header-h) px-4 py-16 sm:px-6 sm:py-20 md:px-8">
      <div className={`overflow-hidden p-6 sm:p-10 ${card}`}>
        <SectionHead eyebrow={tr(C.eyebrow, locale)} title={tr(C.title, locale)} text={tr(C.text, locale)} />
        <form onSubmit={run} className="mt-8 flex flex-col gap-3 sm:flex-row">
          <label className="sr-only" htmlFor="diag-url">
            URL
          </label>
          <input
            id="diag-url"
            inputMode="url"
            autoComplete="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={tr(C.placeholder, locale)}
            className="min-h-12 flex-1 rounded-full border border-black/15 bg-transparent px-5 text-base outline-none focus:border-neutral-900 dark:border-white/20 dark:focus:border-white"
          />
          <button type="submit" disabled={busy || !url.trim()} className={`${btnDark} min-h-12 disabled:opacity-50`}>
            {busy ? tr(C.running, locale) : tr(C.run, locale)}
          </button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs opacity-60">
          <span>{tr(C.privacy, locale)}</span>
          <a
            href={waLink(locale === "pt" ? "Oi, Pedro! Ainda não tenho site e queria entender como funciona." : "Hi Pedro! I don't have a website yet and want to know how it works.")}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => track("whatsapp_click", { place: "diag_nosite" })}
            className="underline underline-offset-4"
          >
            {tr(C.noSite, locale)} →
          </a>
        </div>
        {error ? <p className="mt-4 text-sm text-red-600">{error}</p> : null}

        {busy ? (
          <div className="mt-8 grid gap-2" aria-hidden>
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="h-10 animate-pulse rounded-xl bg-black/5 dark:bg-white/5" style={{ animationDelay: `${i * 120}ms` }} />
            ))}
          </div>
        ) : null}

        {result ? (
          <div className="mt-8 grid gap-8 md:grid-cols-[220px_1fr]" aria-live="polite">
            <div className="flex flex-col items-center text-center">
              <div className="relative size-44">
                <svg viewBox="0 0 120 120" className="size-full -rotate-90">
                  <circle cx="60" cy="60" r="52" fill="none" strokeWidth="10" className="stroke-black/8 dark:stroke-white/10" />
                  <circle
                    cx="60"
                    cy="60"
                    r="52"
                    fill="none"
                    strokeWidth="10"
                    strokeLinecap="round"
                    stroke={tone(result.score)}
                    strokeDasharray={`${(result.score / 100) * 326.7} 326.7`}
                    className="transition-[stroke-dasharray] duration-1000"
                  />
                </svg>
                <span className="absolute inset-0 grid place-content-center">
                  <span className="text-5xl font-bold tabular-nums">{result.score}</span>
                  <span className="text-xs opacity-60">/ 100</span>
                </span>
              </div>
              <p className="mt-3 font-semibold" style={{ color: tone(result.score) }}>
                {result.socialOnly ? (locale === "pt" ? "Só rede social" : "Social media only") : result.offline ? (locale === "pt" ? "Site fora do ar" : "Site offline") : verdict}
              </p>
              <p className="mt-1 max-w-full truncate text-xs opacity-60">{host}</p>
            </div>
            <div>
              {result.socialOnly ? (
                <p className="leading-relaxed opacity-80">
                  {locale === "pt"
                    ? "Esse endereço é uma rede social, não um site. Instagram é ótimo para aparecer, mas não aparece no Google quando alguém procura o seu serviço na cidade, não mostra preços organizados e some no meio do feed. Um site simples resolve isso e leva a pessoa direto para o WhatsApp."
                    : "That's a social profile, not a website. Instagram is great for reach, but it doesn't show up on Google when people search your service in town. A simple site fixes that and sends people straight to WhatsApp."}
                </p>
              ) : result.offline ? (
                <p className="leading-relaxed opacity-80">
                  {locale === "pt" ? "Não consegui abrir esse site. Se ele estiver fora do ar, cada cliente que tenta entrar está indo embora." : "I couldn't open this site. If it's down, every visitor is leaving."}
                </p>
              ) : (
                <ul className="grid gap-2">
                  {[...result.checks].sort((a, b) => Number(a.ok) - Number(b.ok) || b.weight - a.weight).map((c) => (
                    <li key={c.id} className={`flex gap-3 rounded-xl px-3 py-2.5 ${c.ok ? "" : "bg-red-500/6"}`}>
                      <span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full text-[11px] font-bold text-white ${c.ok ? "bg-[#16a34a]" : "bg-[#dc2626]"}`} aria-hidden>
                        {c.ok ? "✓" : "!"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium">
                          {tr(LABELS[c.id]?.name ?? { pt: c.id, en: c.id }, locale)}
                          {c.value && c.id === "speed" ? <span className="ml-2 font-normal opacity-60">{c.value}</span> : null}
                        </span>
                        {!c.ok ? <span className="block text-sm opacity-70">{tr(LABELS[c.id]?.bad ?? { pt: "", en: "" }, locale)}</span> : null}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={waLink(waMsg)} target="_blank" rel="noopener noreferrer" onClick={() => track("lead_diagnose", { score: result.score })} className={btnWa}>
                  <WaIcon className="size-4" />
                  {tr(C.cta, locale)}
                </a>
                <button type="button" className={btnLine} onClick={() => setResult(null)}>
                  {locale === "pt" ? "Analisar outro" : "Check another"}
                </button>
              </div>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}
