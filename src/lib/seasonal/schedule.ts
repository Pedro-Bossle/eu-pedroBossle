/**
 * Temas sazonais do site (Natal, Ano Novo, Páscoa, Halloween, Black Friday).
 * Usado pelo site, pelo painel e pela API — sem nada de DOM aqui.
 */

export const SEASON_SLUGS = ["natal", "ano-novo", "pascoa", "halloween", "black-friday"] as const;
export type SeasonSlug = (typeof SEASON_SLUGS)[number];

export type SeasonTheme = {
  slug: SeasonSlug;
  name: string;
  /** YYYY-MM-DD */
  startsOn: string;
  endsOn: string;
  /** Repete todo ano nas mesmas datas (Páscoa muda de data, então começa desligado). */
  yearly: boolean;
  enabled: boolean;
  priority: number;
  /** Neve, confete, morcego voando */
  effects: boolean;
  bar: {
    enabled: boolean;
    text: { pt: string; en: string };
    cta: { pt: string; en: string };
    /** #secao, /caminho ou https://… */
    link: string;
  };
};

/** Theme no ar para o visitante (sem dados internos). */
export type PublicSeason = Pick<SeasonTheme, "slug" | "effects" | "bar" | "endsOn">;

export const SEASON_NAMES: Record<SeasonSlug, string> = {
  natal: "Natal",
  "ano-novo": "Ano Novo",
  pascoa: "Páscoa",
  halloween: "Halloween",
  "black-friday": "Black Friday",
};

const bar = (pt: string, en: string, ctaPt = "", ctaEn = "", link = "", enabled = true) => ({
  enabled,
  text: { pt, en },
  cta: { pt: ctaPt, en: ctaEn },
  link,
});

/** Agenda padrão: usada até o painel salvar a sua (ou se o banco cair). */
export const DEFAULT_SEASONS: SeasonTheme[] = [
  {
    slug: "black-friday",
    name: SEASON_NAMES["black-friday"],
    startsOn: "2026-11-20",
    endsOn: "2026-11-30",
    yearly: true,
    enabled: true,
    priority: 3,
    effects: false,
    bar: bar("Black Friday: diagnóstico grátis do seu site até 30/11.", "Black Friday: free website check-up until Nov 30.", "Quero o meu", "Get mine", "#diagnostico"),
  },
  {
    slug: "natal",
    name: SEASON_NAMES.natal,
    startsOn: "2026-12-01",
    endsOn: "2026-12-26",
    yearly: true,
    enabled: true,
    priority: 2,
    effects: true,
    bar: bar("Fechando até 19/12, seu site vai pro ar antes do Natal.", "Book by Dec 19 and your site goes live before Christmas.", "Pedir orçamento", "Get a quote", "#contratar"),
  },
  {
    slug: "ano-novo",
    name: SEASON_NAMES["ano-novo"],
    startsOn: "2026-12-27",
    endsOn: "2027-01-06",
    yearly: true,
    enabled: true,
    priority: 2,
    effects: true,
    bar: bar("Agenda de janeiro aberta. Comece o ano com site novo.", "January bookings are open. Start the year with a new site.", "Garantir vaga", "Book a slot", "#contratar"),
  },
  {
    slug: "pascoa",
    name: SEASON_NAMES.pascoa,
    startsOn: "2027-03-22",
    endsOn: "2027-03-28",
    yearly: false,
    enabled: true,
    priority: 1,
    effects: false,
    bar: bar("Feliz Páscoa!", "Happy Easter!", "", "", "", false),
  },
  {
    slug: "halloween",
    name: SEASON_NAMES.halloween,
    startsOn: "2027-10-24",
    endsOn: "2027-10-31",
    yearly: true,
    enabled: true,
    priority: 1,
    effects: true,
    bar: bar("Seu site anda assustando cliente? Faça o diagnóstico grátis.", "Is your site scaring customers away? Run the free check-up.", "Analisar", "Check it", "#diagnostico"),
  },
];

const DATE = /^\d{4}-\d{2}-\d{2}$/;

/** Hoje no fuso de Caxias do Sul (o tema vira à meia-noite daqui, não às 21h do UTC). */
export function todayInBrazil(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo", year: "numeric", month: "2-digit", day: "2-digit" }).format(now);
}

/** Está no ar nesta data? Com "todo ano", compara só dia/mês (aceita virada de ano, ex.: 27/12–06/01). */
export function isLive(t: SeasonTheme, today: string): boolean {
  if (!t.enabled) return false;
  if (today < t.startsOn) return false; // nunca antes da primeira data marcada
  if (!t.yearly) return today <= t.endsOn;
  const md = (s: string) => s.slice(5);
  const [a, b, d] = [md(t.startsOn), md(t.endsOn), md(today)];
  return a <= b ? a <= d && d <= b : d >= a || d <= b;
}

export type SeasonStatus = "live" | "scheduled" | "ended" | "off";

export function seasonStatus(t: SeasonTheme, today: string): SeasonStatus {
  if (!t.enabled) return "off";
  if (isLive(t, today)) return "live";
  if (t.yearly) return "scheduled";
  return today < t.startsOn ? "scheduled" : "ended";
}

/** Último dia em que o tema fica no ar a partir de hoje (para "faltam N dias"). */
export function liveUntil(t: SeasonTheme, today: string): string {
  if (!t.yearly) return t.endsOn;
  const md = t.endsOn.slice(5);
  const y = Number(today.slice(0, 4));
  return `${today.slice(5) <= md ? y : y + 1}-${md}`;
}

/** Tema que vale hoje: o de maior prioridade entre os que estão no ar. */
export function pickSeason(list: SeasonTheme[], today: string): SeasonTheme | null {
  return (
    list
      .filter((t) => isLive(t, today))
      .sort((a, b) => b.priority - a.priority || (a.startsOn < b.startsOn ? 1 : -1))[0] ?? null
  );
}

export function toPublic(t: SeasonTheme, today: string): PublicSeason {
  return { slug: t.slug, effects: t.effects, bar: t.bar, endsOn: liveUntil(t, today) };
}

const str = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

function safeLink(v: unknown): string {
  const s = str(v, 400);
  if (/^#[a-z0-9-]{1,60}$/i.test(s)) return s;
  if (/^\/[a-z0-9\-/?=&#._]{0,200}$/i.test(s)) return s;
  if (/^https:\/\/[^\s"'<>]{1,380}$/i.test(s)) return s;
  return "";
}

/** Valida o que vem do painel. */
export function sanitizeSeason(raw: Record<string, unknown>): SeasonTheme | null {
  const slug = String(raw.slug ?? "") as SeasonSlug;
  if (!SEASON_SLUGS.includes(slug)) return null;
  const startsOn = String(raw.startsOn ?? "");
  const endsOn = String(raw.endsOn ?? "");
  if (!DATE.test(startsOn) || !DATE.test(endsOn) || endsOn < startsOn) return null;
  const b = (raw.bar ?? {}) as Record<string, unknown>;
  const text = (b.text ?? {}) as Record<string, unknown>;
  const cta = (b.cta ?? {}) as Record<string, unknown>;
  const pr = Math.round(Number(raw.priority));
  return {
    slug,
    name: SEASON_NAMES[slug],
    startsOn,
    endsOn,
    yearly: Boolean(raw.yearly),
    enabled: Boolean(raw.enabled),
    priority: Number.isFinite(pr) ? Math.min(9, Math.max(0, pr)) : 1,
    effects: Boolean(raw.effects),
    bar: {
      enabled: Boolean(b.enabled),
      text: { pt: str(text.pt, 140), en: str(text.en, 140) },
      cta: { pt: str(cta.pt, 30), en: str(cta.en, 30) },
      link: safeLink(b.link),
    },
  };
}
