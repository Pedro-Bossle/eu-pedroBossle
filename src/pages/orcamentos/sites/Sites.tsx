import { useCallback, useEffect, useState } from "react";
import { MODELS } from "../../../data/models";
import pt from "../../../i18n/locales/pt";
import { orcamentosApi } from "../../../lib/orcamentos/api";
import type { BrandKit, BrandKitDraft, OrcamentoClient } from "../../../types/orcamentos";
import { btnSm } from "../panelStyles";
import { editorUrl } from "./channel";
import { deleteDraft, listDrafts, newDraftId, saveDraft, type SiteDraft } from "./drafts";
import Editor from "./Editor";
import { KitList, KitSheet } from "./Kits";
import { emptyKit } from "./shared";
import { TEMPLATE_BASE, annotate, parseHtml, serialize } from "./templateDoc";
import { blankPage } from "./builder/kit";
import { BLANK_SECTIONS, sectionById } from "./builder/sections";

type Props = { showToast: (msg: string) => void; clients?: OrcamentoClient[] };

const items = pt.models.items as Record<string, { name: string; niche: string }>;
const modelName = (id: string) => (id === "zero" ? "Página do zero" : (items[id]?.name ?? id));
const modelNiche = (id: string) => items[id]?.niche ?? "";

const fmtWhen = (iso: string) => new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

/** Galeria: seus sites, kits de marca e modelos para começar. */
export default function Sites({ showToast, clients = [] }: Props) {
  const [drafts, setDrafts] = useState<SiteDraft[] | null>(null);
  const [kits, setKits] = useState<BrandKit[] | null>(null);
  const [kitSheet, setKitSheet] = useState<BrandKitDraft | null>(null);
  const [openId, setOpenId] = useState("");
  const [busy, setBusy] = useState("");

  const load = useCallback(async () => {
    try {
      setDrafts(await listDrafts());
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Não foi possível abrir os rascunhos");
      setDrafts([]);
    }
  }, [showToast]);

  const loadKits = useCallback(async () => {
    try {
      setKits((await orcamentosApi.siteKits()).kits ?? []);
    } catch (e) {
      setKits([]);
      showToast(e instanceof Error ? e.message : "Falha ao carregar os kits");
    }
  }, [showToast]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
    void loadKits();
  }, [load, loadKits]);

  const start = async (modelId: string) => {
    setBusy(modelId);
    try {
      let html: string;
      if (modelId === "zero") {
        html = blankPage(BLANK_SECTIONS.map((id) => sectionById(id)?.html() ?? "").join("\n"));
      } else {
        const res = await fetch(`${TEMPLATE_BASE}${modelId}.html`);
        if (!res.ok) throw new Error("Modelo não encontrado");
        html = await res.text();
      }
      const doc = parseHtml(html);
      annotate(doc);
      const draft: SiteDraft = { id: newDraftId(), modelId, name: modelId === "zero" ? "Nova página" : `${modelName(modelId)} (cópia)`, html: serialize(doc), updatedAt: new Date().toISOString() };
      await saveDraft(draft);
      setOpenId(draft.id);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao abrir o modelo");
    } finally {
      setBusy("");
    }
  };

  if (openId) {
    return (
      <Editor
        key={openId}
        id={openId}
        clients={clients}
        showToast={showToast}
        onClose={() => {
          setOpenId("");
          void load();
          void loadKits();
        }}
      />
    );
  }

  return (
    <section className="grid grid-cols-1 gap-9" aria-labelledby="sites-title">
      <header>
        <p className="text-sm font-medium text-muted">Vendas</p>
        <h1 id="sites-title" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          Modelos de site
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Escolha um modelo, aplique o kit de marca do cliente, ajuste textos e fotos direto na página e baixe um .html pronto. O editor
          abre em outra aba e a prévia pode ir para um segundo monitor.
        </p>
      </header>

      {drafts?.length ? (
        <section className="grid grid-cols-1 gap-3" aria-labelledby="drafts-title">
          <h2 id="drafts-title" className="text-base font-semibold">
            Seus sites <span className="text-xs font-normal text-faint">(salvos neste navegador)</span>
          </h2>
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
            {drafts.map((d) => (
              <li key={d.id} className="grid grid-cols-[56px_minmax(0,1fr)] items-center gap-x-3 gap-y-2 rounded-xl border border-line bg-surface p-3">
                {MODELS.find((m) => m.id === d.modelId) ? (
                  <img src={MODELS.find((m) => m.id === d.modelId)?.image} alt="" className="size-14 rounded-lg border border-line object-cover object-top" />
                ) : (
                  <span className="grid size-14 place-items-center rounded-lg border border-dashed border-line text-xl text-faint" aria-hidden>
                    +
                  </span>
                )}
                <button type="button" className="min-w-0 text-left" onClick={() => setOpenId(d.id)}>
                  <span className="block truncate font-medium">{d.name}</span>
                  <span className="block truncate text-xs text-muted">
                    {modelName(d.modelId)} · {fmtWhen(d.updatedAt)}
                  </span>
                </button>
                <span className="col-span-2 flex flex-wrap justify-end gap-1">
                  <a className={btnSm} href={editorUrl(d.id)} target="_blank" rel="noopener">
                    Nova aba
                  </a>
                  <button
                    type="button"
                    className={btnSm}
                    onClick={async () => {
                      await saveDraft({ ...d, id: newDraftId(), name: `${d.name} (cópia)`, updatedAt: new Date().toISOString() });
                      await load();
                    }}
                  >
                    Duplicar
                  </button>
                  <button
                    type="button"
                    className={`${btnSm} text-danger`}
                    onClick={async () => {
                      if (!window.confirm(`Excluir "${d.name}"? Não dá para desfazer.`)) return;
                      await deleteDraft(d.id);
                      await load();
                    }}
                  >
                    Excluir
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section className="grid grid-cols-1 gap-3" aria-labelledby="kits-title">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 id="kits-title" className="text-base font-semibold">
              Kits de marca
            </h2>
            <p className="text-xs text-muted">Cores, fontes, logo, nome e WhatsApp do cliente. Puxe de um site ou print com o Gemini.</p>
          </div>
          <button type="button" className={btnSm} onClick={() => setKitSheet(emptyKit())}>
            + Novo kit
          </button>
        </div>
        {kits === null ? (
          <div className="h-20 animate-pulse rounded-xl bg-sunken/60" aria-hidden />
        ) : (
          <KitList
            kits={kits}
            clients={clients}
            onEdit={(k) => setKitSheet({ ...k })}
            onDelete={async (k) => {
              if (!window.confirm(`Excluir o kit "${k.name}"?`)) return;
              try {
                await orcamentosApi.deleteSiteKit(k.id);
                setKits((list) => (list ?? []).filter((x) => x.id !== k.id));
              } catch (e) {
                showToast(e instanceof Error ? e.message : "Falha ao excluir");
              }
            }}
          />
        )}
      </section>

      <section className="grid grid-cols-1 gap-3" aria-labelledby="models-title">
        <h2 id="models-title" className="text-base font-semibold">
          Começar de um modelo
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <li>
            <button
              type="button"
              disabled={Boolean(busy)}
              onClick={() => void start("zero")}
              className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface text-left transition-[border-color,transform] hover:-translate-y-0.5 hover:border-accent disabled:opacity-60"
            >
              <span className="grid aspect-[16/10] w-full place-items-center bg-[radial-gradient(60%_60%_at_50%_30%,rgb(47_111_237/0.14),transparent)]">
                <span className="grid gap-2 text-center">
                  <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-accent text-3xl font-light text-accent-ink transition-transform group-hover:scale-110">+</span>
                  <span className="text-xs text-muted">Seções prontas · animações · interatividade</span>
                </span>
              </span>
              <span className="flex items-center justify-between gap-3 p-4">
                <span className="min-w-0">
                  <span className="block font-semibold">Começar do zero</span>
                  <span className="block text-xs text-muted">Monte a landing page com blocos</span>
                </span>
                <span className="shrink-0 text-sm font-medium text-accent-text">{busy === "zero" ? "Abrindo…" : "Criar"}</span>
              </span>
            </button>
          </li>
          {MODELS.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => void start(m.id)}
                className="group block w-full overflow-hidden rounded-2xl border border-line bg-surface text-left transition-[border-color,transform] hover:-translate-y-0.5 hover:border-line-strong disabled:opacity-60"
              >
                <span className="block aspect-[16/10] overflow-hidden bg-sunken">
                  <img src={m.image} alt="" loading="lazy" className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                </span>
                <span className="flex items-center justify-between gap-3 p-4">
                  <span className="min-w-0">
                    <span className="block font-semibold">{modelName(m.id)}</span>
                    <span className="block text-xs text-muted">{modelNiche(m.id)}</span>
                  </span>
                  <span className="shrink-0 text-sm font-medium text-accent-text">{busy === m.id ? "Abrindo…" : "Editar"}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      {kitSheet ? (
        <KitSheet
          initial={kitSheet}
          clients={clients}
          showToast={showToast}
          onClose={() => setKitSheet(null)}
          onSaved={(k) => {
            setKitSheet(null);
            setKits((list) => [k, ...(list ?? []).filter((x) => x.id !== k.id)]);
          }}
        />
      ) : null}
    </section>
  );
}
