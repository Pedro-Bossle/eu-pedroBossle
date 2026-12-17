import {
  Fragment,
  useEffect,
  useState,
  type CSSProperties,
  type FormEvent,
  type ReactNode,
} from "react";
import { HIRE_STYLES, preloadHireFont } from "../data/hireStyles";
import { hireCssVars, hireTokens, useHireStyle, useSiteDark } from "../lib/useHireStyle";
import { Link } from "react-router";
import { MODELS, isModelId } from "../data/models";
import { useLanguage } from "../i18n/LanguageContext";
import { ALREADY_HAS, FEATURES, WA_DEFAULT, tr, waLink } from "../data/business";
import { track } from "../lib/track";
import { WaIcon } from "./sales/ui";
import { maskPhoneBr } from "../lib/phoneMask";

/** Tipografia fixa da UI de seleção — não herda o estilo ativo. */
const UI_FONT =
  '"Montserrat Variable", "Montserrat", system-ui, sans-serif';

function isEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

type HireMeProps = {
  id?: string;
  /** Tag do título principal (a página de contato usa h1). */
  heading?: "h1" | "h2";
  initialModel?: string;
  /** Texto que já chega na ideia (ex.: a caixa "pra que tipo de negócio" dos modelos). */
  initialIdea?: string;
  /** Conteúdo extra, exibido abaixo do formulário e já dentro do estilo ativo. */
  children?: ReactNode;
};

function HireMe({
  id = "contratar",
  heading = "h2",
  initialModel = "",
  initialIdea = "",
  children,
}: HireMeProps) {
  const Heading = heading;
  const { t, locale } = useLanguage();
  const { styleId, style, select: setStyleId } = useHireStyle();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [idea, setIdea] = useState(initialIdea.slice(0, 600));
  const [model, setModel] = useState(isModelId(initialModel) ? initialModel : "");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error" | "rate"
  >("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [step, setStep] = useState(0);
  const [phone, setPhone] = useState("");
  const [need, setNeed] = useState("");
  const [features, setFeatures] = useState<string[]>([]);
  const [has, setHas] = useState<string[]>([]);
  const [deadline, setDeadline] = useState("");
  const [sentSummary, setSentSummary] = useState("");

  // O catálogo de modelos pré-seleciona o modelo e rola até aqui
  useEffect(() => {
    const onModel = (event: Event) => {
      const id = (event as CustomEvent<string>).detail;
      if (isModelId(id)) setModel(id);
    };
    window.addEventListener("hire:model", onModel);
    return () => window.removeEventListener("hire:model", onModel);
  }, []);

  // No modo escuro do site, os estilos claros usam a versão escura deles
  const dark = useSiteDark();
  const cssVars = hireCssVars(style, dark);
  const stepLabels = locale === "pt" ? ["Você", "Projeto", "Ideia"] : ["You", "Project", "Idea"];
  /** "Nada ainda" desmarca o resto (e vice-versa). */
  const nothing = tr(ALREADY_HAS[ALREADY_HAS.length - 1], locale);

  /** Avança de passo; no primeiro, confere nome e e-mail antes. */
  const goNext = () => {
    if (step === 0) {
      const pt = locale === "pt";
      if (name.trim().length < 2) {
        setStatus("error");
        setErrorMsg(pt ? "Coloque seu nome." : "Please add your name.");
        return;
      }
      if (!isEmail(email.trim().toLowerCase())) {
        setStatus("error");
        setErrorMsg(pt ? "Esse e-mail parece incompleto." : "That email looks incomplete.");
        return;
      }
    }
    setStatus("idle");
    setErrorMsg("");
    setStep((s) => Math.min(2, s + 1));
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setErrorMsg("");

    const pt = locale === "pt";
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedIdea = idea.trim();

    if (!trimmedName || trimmedName.length < 2) {
      setStatus("error");
      setErrorMsg(pt ? "Coloque seu nome." : "Please add your name.");
      return;
    }
    if (!isEmail(trimmedEmail)) {
      setStatus("error");
      setErrorMsg(pt ? "Esse e-mail parece incompleto." : "That email looks incomplete.");
      return;
    }
    // A ideia pode ficar em branco se a pessoa já marcou o que precisa
    if ((!trimmedIdea || trimmedIdea.length < 8) && !need && !features.length) {
      setStatus("error");
      setErrorMsg(pt ? "Conte um pouco mais da ideia (uma frase já ajuda)." : "Tell me a bit more about the idea.");
      return;
    }

    const picked = MODELS.find((m) => m.id === model);
    const pickedName = picked ? t.models.items[picked.id].name : "";

    setStatus("loading");
    try {
      const res = await fetch("/api/orcamentos/public/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          idea: [
            pickedName ? `${t.form.modelPrefix}: ${pickedName}` : "",
            need ? `${pt ? "Precisa de" : "Needs"}: ${need}` : "",
            features.length ? `${pt ? "Recursos" : "Features"}: ${features.join(", ")}` : "",
            has.length ? `${pt ? "Já tem" : "Already has"}: ${has.join(", ")}` : "",
            deadline ? `${pt ? "Prazo" : "Deadline"}: ${deadline}` : "",
            phone.trim() ? `WhatsApp: ${phone.trim()}` : "",
          ]
            .filter(Boolean)
            .join("\n")
            .concat(trimmedIdea ? "\n\n" + trimmedIdea : ""),
          style: style.label,
          styleId: picked ? `${style.id}|modelo:${picked.id}` : style.id,
          website: honeypot,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 429) {
        setStatus("rate");
        setErrorMsg(
          typeof data.error === "string" ? data.error : t.hire.rateLimit,
        );
        return;
      }
      if (!res.ok) {
        setStatus("error");
        setErrorMsg(
          typeof data.error === "string" ? data.error : t.hire.error,
        );
        return;
      }
      setStatus("success");
      track("lead_form", { place: "hire" });
      setStep(0);
      setSentSummary([need, deadline].filter(Boolean).join(" · "));
      setName("");
      setEmail("");
      setIdea("");
      setModel("");
      setPhone("");
      setNeed("");
      setFeatures([]);
      setHas([]);
      setDeadline("");
    } catch {
      setStatus("error");
      setErrorMsg(t.hire.error);
    }
  };

  const fieldStyle: CSSProperties = {
    background: "var(--hire-field)",
    color: "var(--hire-field-ink)",
    border: "var(--hire-border-width) solid var(--hire-border)",
    borderRadius: "var(--hire-control-radius)",
    fontFamily: UI_FONT,
    caretColor: "var(--hire-field-ink)",
  };

  /** Evita oval “pill” que corta textarea alta (ex.: Y2K). */
  const areaRadius = (() => {
    const r = style.tokens.controlRadius.trim();
    if (r.includes(" ") || r === "999px") return "16px";
    const n = Number.parseFloat(r);
    if (!Number.isFinite(n) || n > 18) return "16px";
    return r;
  })();

  const areaStyle: CSSProperties = {
    ...fieldStyle,
    borderRadius: areaRadius,
  };

  const labelStyle: CSSProperties = {
    color: "color-mix(in srgb, var(--hire-ink) 78%, var(--hire-muted))",
  };

  /** Decoração some no topo — texto sem “card” por cima */
  const decorMask: CSSProperties = {
    WebkitMaskImage:
      "linear-gradient(180deg, transparent 0%, black 36%, black 100%)",
    maskImage:
      "linear-gradient(180deg, transparent 0%, black 36%, black 100%)",
  };

  return (
    <section
      id={id}
      style={{
        ...cssVars,
        background: "var(--hire-bg)",
        color: "var(--hire-ink)",
      }}
      className="hire-section relative scroll-mt-(--header-h) overflow-x-clip transition-[background,color] duration-500"
    >
      {/* Camada 1 — textura / grade */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-500"
        style={{
          ...decorMask,
          backgroundImage: "var(--hire-pattern)",
          backgroundSize: "var(--hire-pattern-size)",
          backgroundRepeat: "repeat",
          backgroundPosition: "top left",
          opacity: 0.5,
        }}
      />
      {/* Camada 2 — motif do estilo */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 transition-[background] duration-500"
        style={{
          ...decorMask,
          backgroundImage: "var(--hire-motif)",
          backgroundSize: "var(--hire-motif-size)",
          backgroundRepeat: "repeat",
          backgroundPosition: "center",
          opacity: 0.35,
        }}
      />
      {/* Brilhos de acento */}
      <div
        aria-hidden
        className="pointer-events-none absolute -left-24 top-1/3 hidden size-72 rounded-full blur-3xl transition-colors duration-500 md:block"
        style={{ background: "color-mix(in srgb, var(--hire-accent) 16%, transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 bottom-8 hidden size-80 rounded-full blur-3xl transition-colors duration-500 md:block"
        style={{ background: "color-mix(in srgb, var(--hire-accent) 12%, transparent)" }}
      />

      <div className="relative mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 sm:py-20 md:px-8">
        <div style={{ fontFamily: UI_FONT }}>
          <p
            className="text-sm font-medium uppercase tracking-widest"
            style={{ color: "var(--hire-muted)" }}
          >
            {t.hire.eyebrow}
          </p>
          <Heading
            className="mt-2 min-h-[3.75em] text-2xl font-semibold tracking-tight sm:min-h-[2.5em] sm:text-3xl md:min-h-[1.25em] md:text-4xl"
            style={{
              lineHeight: 1.25,
              fontFamily: "var(--hire-font)",
              letterSpacing: "var(--hire-tracking)",
              color: "var(--hire-ink)",
            }}
          >
            {t.hire.title}
          </Heading>
          <p
            className="mt-3 max-w-xl text-base leading-relaxed"
            style={{ color: "var(--hire-muted)" }}
          >
            {t.hire.subtitle}
          </p>
        </div>

        {/* Estilo à esquerda (paleta compacta) e formulário em 3 passos à direita */}
        <div className="mt-8 grid min-w-0 gap-8 lg:mt-10 lg:grid-cols-[minmax(0,3fr)_minmax(0,7fr)] lg:items-start lg:gap-10">
          <div className="min-w-0 lg:sticky lg:top-[calc(var(--header-h,72px)+16px)]" style={{ fontFamily: UI_FONT }}>
            <p className="text-sm font-semibold" style={{ color: "var(--hire-ink)" }}>
              <span style={{ color: "var(--hire-accent)" }}>1.</span> {t.hire.step1}
            </p>
            <p className="mt-1 text-xs" style={{ color: "var(--hire-muted)" }}>
              {t.hire.styleHint}
            </p>

            <div role="radiogroup" aria-label={t.hire.step1} className="mt-4 flex flex-wrap gap-2.5">
              {HIRE_STYLES.map((item) => {
                const on = item.id === styleId;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    aria-label={item.label}
                    title={item.label}
                    onClick={() => setStyleId(item.id)}
                    onPointerEnter={() => void preloadHireFont(item)}
                    className="relative size-9 shrink-0 cursor-pointer overflow-hidden rounded-full transition-[transform,box-shadow] duration-200 hover:scale-110"
                    style={{
                      boxShadow: on
                        ? `0 0 0 2px var(--hire-bg), 0 0 0 4px ${hireTokens(item, dark).accent}`
                        : dark
                          ? "0 0 0 1px rgb(255 255 255 / 0.18)"
                          : "0 0 0 1px rgb(0 0 0 / 0.15)",
                      transform: on ? "scale(1.1)" : undefined,
                    }}
                  >
                    <span className="flex h-full w-full" aria-hidden>
                      {/* No escuro, a amostra mostra a versão escura do estilo */}
                      {(dark && item.dark ? [hireTokens(item, true).bg, hireTokens(item, true).ink, hireTokens(item, true).accent] : item.swatch).map((c, ci) => (
                        <span key={`${item.id}-${ci}`} className="h-full flex-1" style={{ background: c }} />
                      ))}
                    </span>
                  </button>
                );
              })}
            </div>

            <p
              className="mt-5 truncate text-lg font-semibold sm:text-xl"
              style={{ fontFamily: "var(--hire-font)", letterSpacing: "var(--hire-tracking)", color: "var(--hire-ink)" }}
            >
              {style.label}
            </p>
            <p
              className="mt-1 line-clamp-3 min-h-[4.25rem] text-sm leading-relaxed sm:line-clamp-2 sm:min-h-[2.85rem]"
              style={{ color: "color-mix(in srgb, var(--hire-ink) 72%, var(--hire-muted))" }}
            >
              {t.hire.vibes[style.id] ?? style.label}
            </p>
          </div>

          <div
            className="hire-card flex min-w-0 flex-col transition-[border-radius,box-shadow,background,border-color] duration-500"
            style={{
              background: "color-mix(in srgb, var(--hire-surface) 92%, var(--hire-field))",
              color: "var(--hire-ink)",
              border: "var(--hire-border-width) solid var(--hire-border)",
              borderRadius: "var(--hire-radius)",
              boxShadow: "var(--hire-shadow)",
              fontFamily: "var(--hire-font)",
            }}
          >
            {status === "success" ? (
              <div
                className="hire-success p-4"
                role="status"
                style={{
                  fontFamily: UI_FONT,
                  color: "var(--hire-ink)",
                  background: "color-mix(in srgb, var(--hire-accent) 14%, var(--hire-field))",
                  border: "var(--hire-border-width) solid var(--hire-accent)",
                  borderRadius: "var(--hire-control-radius)",
                }}
              >
                <p className="flex items-center gap-2 text-base font-bold">
                  <span className="grid size-7 place-items-center rounded-full bg-[#16a34a] text-sm text-white">✓</span>
                  {locale === "pt" ? "Recebi! Respondo em até 1 dia útil." : "Got it! I'll reply within 1 business day."}
                </p>
                {sentSummary ? <p className="mt-1 text-sm opacity-75">{sentSummary}</p> : null}
                <a
                  href={waLink(locale === "pt" ? `Oi, Pedro! Acabei de mandar o formulário do site${sentSummary ? ` (${sentSummary})` : ""}.` : "Hi Pedro! I just sent the form on your site.")}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 inline-flex items-center gap-2 text-sm font-semibold underline underline-offset-4"
                >
                  <WaIcon className="size-4 text-[#25d366]" />
                  {locale === "pt" ? "Quer agilizar? Me chama no WhatsApp" : "In a hurry? Message me on WhatsApp"}
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setStatus("idle");
                    setStep(0);
                  }}
                  className="mt-3 block cursor-pointer text-xs font-semibold underline underline-offset-4"
                >
                  {locale === "pt" ? "Enviar outra mensagem" : "Send another message"}
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  if (step < 2) {
                    e.preventDefault();
                    goNext();
                  } else submit(e);
                }}
                className="relative flex flex-col gap-5"
                style={{ fontFamily: UI_FONT }}
              >
                {/* Trilha dos 3 passos */}
                <ol className="flex items-center gap-2" aria-label={locale === "pt" ? "Passos do formulário" : "Form steps"}>
                  {stepLabels.map((label, i) => (
                    <Fragment key={label}>
                      {i > 0 ? (
                        <li aria-hidden className="h-px min-w-4 flex-1" style={{ background: i <= step ? "var(--hire-accent)" : "var(--hire-border)" }} />
                      ) : null}
                      <li>
                        <button
                          type="button"
                          disabled={i > step}
                          aria-current={i === step ? "step" : undefined}
                          onClick={() => setStep(i)}
                          className="flex cursor-pointer items-center gap-2 text-xs font-semibold disabled:cursor-default"
                        >
                          <span
                            className="grid size-7 place-items-center rounded-full text-xs font-bold transition-colors duration-300"
                            style={{
                              background: i <= step ? "var(--hire-accent)" : "var(--hire-field)",
                              color: i <= step ? "var(--hire-accent-ink)" : "var(--hire-muted)",
                              border: "1px solid var(--hire-border)",
                            }}
                          >
                            {i < step ? "✓" : i + 1}
                          </span>
                          <span className={i === step ? "" : "hidden sm:inline"} style={{ color: i === step ? "var(--hire-ink)" : "var(--hire-muted)" }}>
                            {label}
                          </span>
                        </button>
                      </li>
                    </Fragment>
                  ))}
                </ol>

                {step === 0 ? (
                  <div className="grid gap-4">
                    <p className="text-base font-semibold sm:text-lg" style={{ color: "var(--hire-ink)" }}>
                      {locale === "pt" ? "Para quem eu respondo?" : "Who do I reply to?"}
                    </p>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <label className="block text-xs font-medium" style={labelStyle}>
                        {t.hire.name}
                        <input
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          required
                          maxLength={120}
                          autoComplete="name"
                          enterKeyHint="next"
                          className="hire-field mt-1.5 box-border h-12 w-full px-3.5 text-base outline-none sm:h-11 sm:px-3 sm:text-sm"
                          style={fieldStyle}
                        />
                      </label>
                      <label className="block text-xs font-medium" style={labelStyle}>
                        {t.hire.email}
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          maxLength={200}
                          autoComplete="email"
                          enterKeyHint="next"
                          inputMode="email"
                          className="hire-field mt-1.5 box-border h-12 w-full px-3.5 text-base outline-none sm:h-11 sm:px-3 sm:text-sm"
                          style={fieldStyle}
                        />
                      </label>
                    </div>
                    <label className="block text-xs font-medium sm:max-w-[calc(50%-0.5rem)]" style={labelStyle}>
                      WhatsApp <span className="opacity-60">({locale === "pt" ? "opcional, respondo mais rápido" : "optional, faster reply"})</span>
                      <input
                        value={phone}
                        onChange={(e) => setPhone(maskPhoneBr(e.target.value))}
                        inputMode="tel"
                        autoComplete="tel"
                        placeholder="(54) 9 9999-9999"
                        className="hire-field mt-1.5 box-border h-12 w-full px-3.5 text-base outline-none sm:h-11 sm:px-3 sm:text-sm"
                        style={fieldStyle}
                      />
                    </label>
                  </div>
                ) : null}

                {step === 1 ? (
                  <div className="grid gap-4">
                    <p className="text-base font-semibold sm:text-lg" style={{ color: "var(--hire-ink)" }}>
                      {locale === "pt" ? "Sobre o projeto" : "About the project"}
                    </p>
                    <label className="block text-xs font-medium sm:max-w-[calc(50%-0.5rem)]" style={labelStyle}>
                      {t.form.model}
                      <select
                        value={model}
                        onChange={(e) => setModel(e.target.value)}
                        className="hire-field mt-1.5 box-border h-12 w-full px-3.5 text-base outline-none sm:h-11 sm:px-3 sm:text-sm"
                        style={fieldStyle}
                      >
                        <option value="">{t.form.modelNone}</option>
                        {MODELS.map((m) => (
                          <option key={m.id} value={m.id}>
                            {t.models.items[m.id].name}
                          </option>
                        ))}
                      </select>
                    </label>

                    {/* Perguntas rápidas em chips: a proposta já sai certa e a conversa rende mais */}
                    {(
                      [
                        [locale === "pt" ? "O que você precisa?" : "What do you need?", false, need ? [need] : [], (o: string) => setNeed(need === o ? "" : o), locale === "pt" ? ["Página de vendas", "Site completo", "Sistema / painel", "Loja ou catálogo", "Ainda não sei"] : ["Landing page", "Full website", "System / dashboard", "Store or catalog", "Not sure yet"]],
                        [locale === "pt" ? "O que o site precisa fazer? (marque quantos quiser)" : "What should it do? (pick any)", true, features, (o: string) => setFeatures((v) => (v.includes(o) ? v.filter((x) => x !== o) : [...v, o])), FEATURES.map((f) => tr(f, locale))],
                        [locale === "pt" ? "Você já tem…" : "You already have…", true, has, (o: string) => setHas((v) => (v.includes(o) ? v.filter((x) => x !== o) : o === nothing ? [o] : [...v.filter((x) => x !== nothing), o])), ALREADY_HAS.map((f) => tr(f, locale))],
                        [locale === "pt" ? "Para quando?" : "When?", false, deadline ? [deadline] : [], (o: string) => setDeadline(deadline === o ? "" : o), locale === "pt" ? ["Urgente", "Este mês", "1 a 2 meses", "Sem pressa"] : ["ASAP", "This month", "1–2 months", "No rush"]],
                      ] as const
                    ).map(([label, multi, value, toggle, options]) => (
                      <div key={label} role={multi ? "group" : "radiogroup"} aria-label={label}>
                        <p className="text-xs font-medium" style={labelStyle}>
                          {label}
                        </p>
                        <div className="mt-1.5 flex flex-wrap gap-1.5">
                          {options.map((o) => {
                            const on = value.includes(o);
                            return (
                              <button
                                key={o}
                                type="button"
                                role={multi ? "checkbox" : "radio"}
                                aria-checked={on}
                                onClick={() => toggle(o)}
                                className="h-9 cursor-pointer px-3 text-xs font-semibold transition-all duration-200 hover:-translate-y-0.5"
                                style={{
                                  borderRadius: "var(--hire-control-radius)",
                                  border: on ? "2px solid var(--hire-accent)" : "var(--hire-border-width) solid var(--hire-border)",
                                  background: on ? "color-mix(in srgb, var(--hire-accent) 18%, var(--hire-field))" : "var(--hire-field)",
                                  color: "var(--hire-field-ink)",
                                }}
                              >
                                {on ? "✓ " : ""}
                                {o}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : null}

                {step === 2 ? (
                  <div className="grid gap-4">
                    <p className="text-base font-semibold sm:text-lg" style={{ color: "var(--hire-ink)" }}>
                      {locale === "pt" ? "Conte a ideia" : "Tell me the idea"}
                    </p>
                    <label className="block text-xs font-medium" style={labelStyle}>
                      {t.hire.idea}
                      <textarea
                        value={idea}
                        onChange={(e) => setIdea(e.target.value)}
                        maxLength={3500}
                        placeholder={locale === "pt" ? "Ex.: Tenho uma barbearia e quero que o cliente marque horário pelo site e caia no meu WhatsApp." : t.hire.ideaPlaceholder}
                        rows={5}
                        className="hire-field mt-1.5 box-border h-40 w-full resize-y px-3.5 py-3 text-base outline-none sm:h-40 sm:resize-none sm:px-3 sm:py-2.5 sm:text-sm"
                        style={areaStyle}
                      />
                    </label>
                    <p className="text-xs leading-relaxed" style={{ color: "var(--hire-muted)" }}>
                      {t.hire.promise}
                    </p>
                  </div>
                ) : null}

                <input
                  type="text"
                  name="website"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                  tabIndex={-1}
                  autoComplete="off"
                  className="absolute -left-[9999px] h-0 w-0 opacity-0"
                  aria-hidden
                />

                {/* Navegação */}
                <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
                  {step > 0 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setStatus("idle");
                        setStep((s) => Math.max(0, s - 1));
                      }}
                      className="h-11 cursor-pointer px-2 text-sm font-semibold underline-offset-4 hover:underline"
                      style={{ color: "var(--hire-ink)" }}
                    >
                      ← {locale === "pt" ? "Voltar" : "Back"}
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    disabled={status === "loading"}
                    className="box-border h-12 w-full px-5 text-sm font-bold transition hover:opacity-90 disabled:opacity-50 sm:h-11 sm:w-auto sm:min-w-[180px]"
                    style={{
                      background: "var(--hire-accent)",
                      color: "var(--hire-accent-ink)",
                      borderRadius: "var(--hire-control-radius)",
                      boxShadow: "var(--hire-shadow)",
                      border: "var(--hire-border-width) solid var(--hire-border)",
                    }}
                  >
                    {step < 2
                      ? locale === "pt"
                        ? "Continuar →"
                        : "Continue →"
                      : status === "loading"
                        ? t.hire.submitting
                        : locale === "pt"
                          ? "Quero marcar a conversa"
                          : "Book the chat"}
                  </button>
                </div>

                {status === "error" || status === "rate" ? (
                  <p className="text-sm font-medium" role="alert" style={{ color: "var(--hire-ink)" }}>
                    {errorMsg || (status === "rate" ? t.hire.rateLimit : t.hire.error)}
                  </p>
                ) : null}

                {step === 2 ? (
                  <div className="grid gap-3 border-t pt-4" style={{ borderColor: "var(--hire-border)" }}>
                    <a
                      href={waLink(tr(WA_DEFAULT, locale))}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => track("whatsapp_click", { place: "hire" })}
                      className="inline-flex items-center gap-2 self-start text-sm font-semibold underline-offset-4 hover:underline"
                      style={{ color: "var(--hire-ink)" }}
                    >
                      <WaIcon className="size-4 text-[#25d366]" />
                      {locale === "pt" ? "Prefere o WhatsApp? Chama direto, respondo rápido →" : "Prefer WhatsApp? Message me directly →"}
                    </a>
                    <p className="text-xs" style={{ color: "var(--hire-muted)" }}>
                      {t.form.noticePre}{" "}
                      <Link to="/politica-de-privacidade" target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">
                        {t.form.consentLink}
                      </Link>{" "}
                      {t.form.noticePost}
                    </p>
                  </div>
                ) : null}
              </form>
            )}
          </div>
        </div>

        {children ? <div className="mt-10 sm:mt-12">{children}</div> : null}
      </div>
    </section>
  );
}

export default HireMe;
