import { useEffect, useState } from "react";
import { orcamentosApi } from "../../../lib/orcamentos/api";
import { liveUntil, pickSeason, seasonStatus, type SeasonStatus, type SeasonTheme } from "../../../lib/seasonal/schedule";
import { SEASON_LOOK } from "../../../components/seasonal/look";
import { btn, btnPrimary, btnSm, cardClass, inputClass, labelClass, pageTitle } from "../panelStyles";
import Sheet from "../ui/Sheet";

const SITE = "https://www.devbossle.com.br";

const STATUS: Record<SeasonStatus, [string, string]> = {
  live: ["No ar", "bg-accent text-accent-ink"],
  scheduled: ["Agendado", "bg-sunken text-ink"],
  ended: ["Encerrado", "bg-danger-soft text-danger"],
  off: ["Desligado", "bg-sunken text-faint"],
};

const br = (d: string) => `${d.slice(8, 10)}/${d.slice(5, 7)}`;
const daysBetween = (a: string, b: string) => Math.round((Date.parse(`${b}T12:00:00Z`) - Date.parse(`${a}T12:00:00Z`)) / 864e5);

/**
 * Prévia da barra do topo, igual à do site.
 * mode: "auto" segue o modo do painel (claro/escuro); "light"/"dark" força uma versão.
 */
function BarPreview({ t, locale = "pt", mode = "auto" }: { t: SeasonTheme; locale?: "pt" | "en"; mode?: "auto" | "light" | "dark" }) {
  const look = SEASON_LOOK[t.slug];
  const { bar, cta } = mode === "auto" ? look.site : look[mode];
  const Icon = look.Icon;
  const text = t.bar.text[locale];
  if (!t.bar.enabled || !text) return <p className="rounded-lg border border-dashed border-line px-3 py-2 text-xs text-muted">Sem barra no topo{t.bar.enabled && !text ? ` (falta o texto em ${locale === "pt" ? "português" : "inglês"})` : ""}</p>;
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 rounded-lg px-3 py-2 text-[13px] font-semibold ${bar}`}>
      <Icon className="h-4 w-4 shrink-0" />
      <span>{text}</span>
      {t.bar.cta[locale] && t.bar.link ? <span className={`rounded-full px-3 py-0.5 text-xs font-bold ${cta}`}>{t.bar.cta[locale]}</span> : null}
    </div>
  );
}

function Editor({ theme, gemini, onClose, onSaved, showToast }: { theme: SeasonTheme; gemini: boolean; onClose: () => void; onSaved: (t: SeasonTheme) => void; showToast: (m: string) => void }) {
  const [t, setT] = useState(theme);
  const [busy, setBusy] = useState(false);
  const [translating, setTranslating] = useState(false);
  const setBar = (patch: Partial<SeasonTheme["bar"]>) => setT((x) => ({ ...x, bar: { ...x.bar, ...patch } }));

  const save = async () => {
    if (t.endsOn < t.startsOn) return showToast("O fim precisa ser depois do começo");
    setBusy(true);
    try {
      const r = await orcamentosApi.saveSiteTheme(t);
      onSaved(r.theme);
      showToast(
        r.warning
          ? `Tema salvo, mas sem inglês: ${r.warning}`
          : r.translated
            ? "Tema salvo. O inglês foi traduzido pelo Gemini."
            : "Tema salvo. O site atualiza em até 1 minuto.",
      );
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setBusy(false);
    }
  };

  const translate = async () => {
    if (!t.bar.text.pt.trim()) return showToast("Escreva o texto em português primeiro");
    setTranslating(true);
    try {
      const en = await orcamentosApi.translateSiteThemeBar({ text: t.bar.text.pt, cta: t.bar.cta.pt });
      setBar({ text: { ...t.bar.text, en: en.text }, cta: { ...t.bar.cta, en: en.cta } });
      showToast("Traduzido. Confira e salve.");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao traduzir");
    } finally {
      setTranslating(false);
    }
  };

  const reset = async () => {
    try {
      const { theme: def } = await orcamentosApi.resetSiteTheme(t.slug);
      onSaved(def);
      showToast("Voltou para a agenda padrão");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao restaurar");
    }
  };

  const check = (on: boolean, set: (v: boolean) => void, label: string, hint: string) => (
    <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3">
      <input type="checkbox" checked={on} onChange={(e) => set(e.target.checked)} className="mt-0.5 size-4 accent-emerald-700" />
      <span>
        <span className="block text-sm font-medium">{label}</span>
        <span className="block text-xs text-muted">{hint}</span>
      </span>
    </label>
  );

  return (
    <Sheet
      title={`Tema de ${t.name}`}
      subtitle="Enfeites, efeito de fundo e barra no topo do devbossle.com.br"
      onClose={onClose}
      footer={
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" className={btn} onClick={() => void reset()}>
            Voltar ao padrão
          </button>
          <span className="flex gap-2">
            <button type="button" className={btn} onClick={onClose}>
              Cancelar
            </button>
            <button type="button" className={btnPrimary} disabled={busy} onClick={() => void save()}>
              {busy ? "Salvando…" : "Salvar"}
            </button>
          </span>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-5">
        <div className="grid gap-4 sm:grid-cols-3">
          <label className="grid gap-1.5">
            <span className={labelClass}>Começa em</span>
            <input type="date" className={inputClass} value={t.startsOn} onChange={(e) => setT({ ...t, startsOn: e.target.value })} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Termina em</span>
            <input type="date" className={inputClass} value={t.endsOn} min={t.startsOn} onChange={(e) => setT({ ...t, endsOn: e.target.value })} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Prioridade (0–9)</span>
            <input type="number" min={0} max={9} className={inputClass} value={t.priority} onChange={(e) => setT({ ...t, priority: Number(e.target.value) })} />
          </label>
        </div>
        <div className="grid gap-2">
          {check(t.enabled, (v) => setT({ ...t, enabled: v }), "Tema ligado", "Desligado, ele não entra no site mesmo nas datas")}
          {check(t.yearly, (v) => setT({ ...t, yearly: v }), "Repetir todo ano", "Usa só o dia e o mês. A Páscoa muda de data, então deixe desligado nela")}
          {check(t.effects, (v) => setT({ ...t, effects: v }), "Efeito de fundo", t.slug === "black-friday" ? "Black Friday não tem efeito de fundo" : "Papai Noel, neve, fogos, coelho ou bruxa. Some para quem pede menos movimento")}
          {check(t.bar.enabled, (v) => setBar({ enabled: v }), "Barra no topo", "Aviso fino acima do menu. O visitante pode fechar")}
        </div>

        {t.bar.enabled ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5">
              <span className={labelClass}>Texto da barra</span>
              <input className={inputClass} maxLength={140} value={t.bar.text.pt} onChange={(e) => setBar({ text: { ...t.bar.text, pt: e.target.value } })} />
            </label>
            <label className="grid gap-1.5">
              <span className={labelClass}>Texto em inglês {gemini ? "(vazio ou desatualizado = o Gemini traduz ao salvar)" : "(vazio = não mostra em inglês)"}</span>
              <input className={inputClass} maxLength={140} value={t.bar.text.en} onChange={(e) => setBar({ text: { ...t.bar.text, en: e.target.value } })} />
            </label>
            <label className="grid gap-1.5">
              <span className={labelClass}>Botão</span>
              <input className={inputClass} maxLength={30} value={t.bar.cta.pt} onChange={(e) => setBar({ cta: { ...t.bar.cta, pt: e.target.value } })} placeholder="Pedir orçamento" />
            </label>
            <label className="grid gap-1.5">
              <span className={labelClass}>Botão em inglês</span>
              <input className={inputClass} maxLength={30} value={t.bar.cta.en} onChange={(e) => setBar({ cta: { ...t.bar.cta, en: e.target.value } })} placeholder="Get a quote" />
            </label>
            <div className="flex flex-wrap items-center gap-2 sm:col-span-2">
              <button type="button" className={btnSm} disabled={!gemini || translating} onClick={() => void translate()}>
                {translating ? "Traduzindo…" : "Traduzir para inglês com Gemini"}
              </button>
              <span className="text-xs text-muted">{gemini ? "Refaz a tradução do texto e do botão; dá para ajustar antes de salvar." : "Configure GEMINI_API_KEY na Vercel para traduzir."}</span>
            </div>
            <label className="grid gap-1.5 sm:col-span-2">
              <span className={labelClass}>Para onde o botão leva</span>
              <input className={inputClass} value={t.bar.link} onChange={(e) => setBar({ link: e.target.value })} placeholder="#contratar, #diagnostico, /contato ou https://…" />
            </label>
          </div>
        ) : null}

        <div className="grid gap-2">
          <span className={labelClass}>Prévia da barra</span>
          <div className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["light", "No modo claro", "bg-[#f9f9f9]"],
                ["dark", "No modo escuro", "bg-[#121212]"],
              ] as const
            ).map(([mode, label, page]) => (
              <div key={mode} className="grid gap-1.5">
                <span className="text-xs text-muted">{label}</span>
                {/* Fundo da página do site por trás, para ver o contraste real */}
                <div className={`rounded-xl border border-line p-2 ${page}`}>
                  <BarPreview t={t} mode={mode} />
                </div>
              </div>
            ))}
          </div>
          {t.bar.enabled && t.bar.text.en ? (
            <>
              <span className="mt-1 text-xs text-muted">Em inglês</span>
              <BarPreview t={t} locale="en" />
            </>
          ) : null}
        </div>
      </div>
    </Sheet>
  );
}

/** Painel: temas sazonais do site (datas, barra e efeitos). */
export default function SiteThemes({ showToast }: { showToast: (m: string) => void }) {
  const [list, setList] = useState<SeasonTheme[] | null>(null);
  const [today, setToday] = useState("");
  const [migrated, setMigrated] = useState(true);
  const [gemini, setGemini] = useState(false);
  const [editing, setEditing] = useState<SeasonTheme | null>(null);

  useEffect(() => {
    orcamentosApi
      .siteThemes()
      .then((r) => {
        setList(r.themes);
        setToday(r.today);
        setMigrated(r.migrated);
        setGemini(Boolean(r.gemini));
      })
      .catch((e) => {
        setList([]);
        showToast(e instanceof Error ? e.message : "Falha ao carregar");
      });
  }, [showToast]);

  const replace = (t: SeasonTheme) => setList((l) => l?.map((x) => (x.slug === t.slug ? t : x)) ?? l);

  const toggle = async (t: SeasonTheme) => {
    const next = { ...t, enabled: !t.enabled };
    replace(next);
    try {
      replace((await orcamentosApi.saveSiteTheme(next)).theme);
      showToast(next.enabled ? `${t.name} ligado` : `${t.name} desligado`);
    } catch (e) {
      replace(t);
      showToast(e instanceof Error ? e.message : "Falha ao salvar");
    }
  };

  const live = list && today ? pickSeason(list, today) : null;
  const until = live ? liveUntil(live, today) : "";
  const left = live ? daysBetween(today, until) : 0;

  return (
    <section className="grid grid-cols-1 gap-5" aria-label="Temas do site">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={pageTitle}>Temas do site</h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Enfeites nos balões, no logo, nos cookies e no WhatsApp, efeito de fundo e uma barra de aviso no topo. Liga e desliga sozinho pelas datas; se dois coincidirem, vale o de maior prioridade.
          </p>
        </div>
        <a className={btn} href={SITE} target="_blank" rel="noopener noreferrer">
          Ver no site ↗
        </a>
      </header>

      {!migrated ? (
        <p className="rounded-xl bg-danger-soft px-4 py-3 text-sm text-danger">
          A tabela de temas ainda não existe no banco. O site já segue a agenda padrão abaixo; para salvar mudanças, rode <code>npm run db:migrate</code> (migration 025).
        </p>
      ) : null}

      <div className={`${cardClass} flex flex-wrap items-center justify-between gap-3`}>
        {list === null ? (
          <span className="h-5 w-64 animate-pulse rounded bg-sunken" />
        ) : live ? (
          <p className="text-sm">
            <span className="font-semibold">Agora no site: {live.name}</span>
            <span className="text-muted">
              {" "}
              até {br(until)} · {left === 0 ? "último dia" : `faltam ${left} dia${left > 1 ? "s" : ""}`}
            </span>
          </p>
        ) : (
          <p className="text-sm text-muted">Nenhum tema no ar hoje. O site está no visual normal.</p>
        )}
        {live ? (
          <a className={btnSm} href={`${SITE}/?tema=${live.slug}`} target="_blank" rel="noopener noreferrer">
            Abrir como visitante ↗
          </a>
        ) : null}
      </div>

      {list === null ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl bg-sunken/60" />
          ))}
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((t) => {
            const st = seasonStatus(t, today);
            const [label, cls] = STATUS[st];
            const { Icon } = SEASON_LOOK[t.slug];
            return (
              <li key={t.slug} className={`grid content-start gap-3 rounded-2xl border border-line bg-surface p-4 ${st === "off" ? "opacity-70" : ""}`}>
                <div className="flex items-center gap-3">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-sunken">
                    <Icon className="h-6 w-6" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold">{t.name}</span>
                    <span className="block text-xs text-muted">
                      {br(t.startsOn)} → {br(t.endsOn)}
                      {t.yearly ? " · todo ano" : ` · ${t.endsOn.slice(0, 4)}`} · prioridade {t.priority}
                    </span>
                  </span>
                  <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold whitespace-nowrap ${cls}`}>{label}</span>
                </div>
                <BarPreview t={t} />
                <div className="flex flex-wrap items-center gap-1.5">
                  <button type="button" className={btnSm} onClick={() => setEditing(t)}>
                    Editar
                  </button>
                  <button type="button" className={btnSm} onClick={() => void toggle(t)} disabled={!migrated}>
                    {t.enabled ? "Desligar" : "Ligar"}
                  </button>
                  <a className={`${btnSm} ml-auto`} href={`${SITE}/?tema=${t.slug}`} target="_blank" rel="noopener noreferrer">
                    Testar no site ↗
                  </a>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <p className="text-xs text-muted">
        “Testar no site” abre com <code>?tema=</code> e vale só naquela aba (para sair, use <code>?tema=off</code> ou feche a aba). O visitante comum só vê o tema nas datas.
      </p>

      {editing ? (
        <Editor
          theme={editing}
          gemini={gemini}
          showToast={showToast}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            replace(saved);
            setEditing(null);
          }}
        />
      ) : null}
    </section>
  );
}
