import { useEffect, useState } from "react";
import { orcamentosApi } from "../../../lib/orcamentos/api";
import type { SiteProject, SiteProjectDraft } from "../../../types/orcamentos";
import { STATIC_PROJECTS, projectImage } from "../../../data/siteProjects";
import { projectLogos } from "../../../data/projectLogos";
import { btn, btnPrimary, btnSm, btnDangerSm, cardClass, inputClass, labelClass, pageTitle, textareaClass } from "../panelStyles";
import Sheet from "../ui/Sheet";
import Icon from "../ui/Icon";
import { imageToDataUrl } from "../sites/templateDoc";

const SITE = "https://www.devbossle.com.br/#projetos";

const blank = (): SiteProjectDraft => ({
  title: "",
  description: { pt: "", en: "" },
  category: { pt: ["Site institucional"], en: ["Institutional website"] },
  stack: [],
  year: new Date().getFullYear(),
  visibility: "public",
  featured: true,
  openSource: false,
  image: "",
  link: "",
  visual: { background: "#1f2937", accent: "#38bdf8" },
  hidden: false,
});

/** Miniatura no mesmo desenho do carrossel do site. */
function CardPreview({ p, compact }: { p: Pick<SiteProject, "title" | "description" | "category" | "stack" | "year" | "image" | "visual">; compact?: boolean }) {
  const logo = projectImage(p.image);
  return (
    <div className={`flex overflow-hidden rounded-xl border border-line bg-surface ${compact ? "h-28" : "h-44"}`}>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1 p-3">
        <p className="truncate text-[10px] font-medium tracking-[0.14em] text-faint uppercase">
          {(p.category.pt ?? []).join(" • ") || "Categoria"} · {p.year}
        </p>
        <p className="truncate text-sm font-semibold text-ink">{p.title || "Nome do projeto"}</p>
        {!compact ? <p className="line-clamp-3 text-xs text-muted">{p.description.pt || "Descrição curta do projeto."}</p> : null}
        <p className="flex flex-wrap gap-1">
          {p.stack.slice(0, compact ? 2 : 4).map((s) => (
            <span key={s} className="rounded border border-line px-1.5 text-[10px] text-muted">
              {s}
            </span>
          ))}
        </p>
      </div>
      <div className="relative w-[42%] shrink-0" style={{ background: p.visual.background }}>
        <span className="absolute inset-0 opacity-25 [background-image:radial-gradient(circle,currentColor_1px,transparent_1px)] [background-size:10px_10px]" style={{ color: p.visual.accent }} />
        <span className="absolute top-1/2 left-1/2 size-20 -translate-1/2 rounded-full opacity-40 blur-xl" style={{ background: p.visual.accent }} />
        {logo ? <img src={logo} alt="" className="absolute top-1/2 left-1/2 h-3/4 w-3/4 -translate-1/2 object-contain" /> : null}
      </div>
    </div>
  );
}

function Editor({ draft, onClose, onSaved, showToast }: { draft: SiteProjectDraft; onClose: () => void; onSaved: (p: SiteProject) => void; showToast: (m: string) => void }) {
  const [d, setD] = useState(draft);
  const [busy, setBusy] = useState(false);
  const set = <K extends keyof SiteProjectDraft>(k: K, v: SiteProjectDraft[K]) => setD((x) => ({ ...x, [k]: v }));
  const csv = (v: string) =>
    v
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);

  const upload = async (f: File | undefined) => {
    if (!f) return;
    try {
      set("image", await imageToDataUrl(f, 640));
    } catch {
      showToast("Não consegui ler essa imagem");
    }
  };

  const save = async () => {
    if (!d.title.trim()) return showToast("Dê um nome ao projeto");
    setBusy(true);
    try {
      const { project } = await orcamentosApi.saveSiteProject(d);
      onSaved(project);
      showToast("Projeto salvo. O site atualiza em até 1 minuto.");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao salvar");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet
      title={d.id ? "Editar projeto" : "Novo projeto"}
      subtitle="Aparece no carrossel de projetos do site"
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className={btnPrimary} disabled={busy} onClick={() => void save()}>
            {busy ? "Salvando…" : "Salvar"}
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-5">
        <CardPreview p={d} />

        <label className="grid gap-1.5">
          <span className={labelClass}>Nome</span>
          <input className={inputClass} value={d.title} onChange={(e) => set("title", e.target.value)} placeholder="Ex.: Maxi Metal" />
        </label>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1.5">
            <span className={labelClass}>Descrição (português)</span>
            <textarea className={`${textareaClass} !min-h-28`} value={d.description.pt} onChange={(e) => set("description", { ...d.description, pt: e.target.value })} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Descrição (inglês)</span>
            <textarea className={`${textareaClass} !min-h-28`} value={d.description.en} onChange={(e) => set("description", { ...d.description, en: e.target.value })} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Categoria (separe por vírgula)</span>
            <input className={inputClass} value={d.category.pt.join(", ")} onChange={(e) => set("category", { ...d.category, pt: csv(e.target.value) })} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Categoria em inglês</span>
            <input className={inputClass} value={d.category.en.join(", ")} onChange={(e) => set("category", { ...d.category, en: csv(e.target.value) })} />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Tecnologias (vírgula)</span>
            <input className={inputClass} value={d.stack.join(", ")} onChange={(e) => set("stack", csv(e.target.value))} placeholder="React, TypeScript, Supabase" />
          </label>
          <label className="grid gap-1.5">
            <span className={labelClass}>Ano</span>
            <input className={inputClass} type="number" value={d.year} onChange={(e) => set("year", Number(e.target.value))} />
          </label>
          <label className="grid gap-1.5 sm:col-span-2">
            <span className={labelClass}>Link do projeto no ar</span>
            <input className={inputClass} value={d.link} onChange={(e) => set("link", e.target.value)} placeholder="https://…" inputMode="url" />
          </label>
        </div>

        <div className="grid gap-2">
          <span className={labelClass}>Logo ou imagem</span>
          <div className="flex flex-wrap gap-2">
            {Object.entries(projectLogos).map(([k, src]) => (
              <button
                key={k}
                type="button"
                title={k}
                onClick={() => set("image", k)}
                className={`grid size-14 place-items-center rounded-xl border p-1.5 ${d.image === k ? "border-accent ring-2 ring-accent/30" : "border-line"}`}
                style={{ background: d.visual.background }}
              >
                <img src={src} alt={k} className="max-h-full max-w-full object-contain" />
              </button>
            ))}
            <label className={`${btnSm} cursor-pointer`}>
              <Icon d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" className="size-4" />
              Enviar imagem
              <input type="file" accept="image/*" className="sr-only" onChange={(e) => void upload(e.target.files?.[0])} />
            </label>
            {d.image ? (
              <button type="button" className={btnSm} onClick={() => set("image", "")}>
                Sem imagem
              </button>
            ) : null}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {(
            [
              ["background", "Cor de fundo"],
              ["accent", "Cor de destaque"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex items-center gap-3">
              <input type="color" value={d.visual[k]} onChange={(e) => set("visual", { ...d.visual, [k]: e.target.value })} className="size-10 cursor-pointer rounded-lg border border-line bg-transparent" aria-label={label} />
              <span className="text-sm">{label}</span>
            </label>
          ))}
        </div>

        <div className="grid gap-2">
          {(
            [
              ["hidden", "Esconder do site", "Fica salvo aqui, mas não aparece no carrossel"],
              ["visibility", "Projeto privado", "Sem o link “Acesse o projeto” (sistema interno de cliente)"],
              ["openSource", "Código aberto", "Marca como open source"],
            ] as const
          ).map(([k, label, hint]) => {
            const on = k === "visibility" ? d.visibility === "private" : Boolean(d[k]);
            return (
              <label key={k} className="flex cursor-pointer items-start gap-3 rounded-xl border border-line p-3">
                <input
                  type="checkbox"
                  checked={on}
                  onChange={(e) => (k === "visibility" ? set("visibility", e.target.checked ? "private" : "public") : set(k, e.target.checked))}
                  className="mt-0.5 size-4 accent-emerald-700"
                />
                <span>
                  <span className="block text-sm font-medium">{label}</span>
                  <span className="block text-xs text-muted">{hint}</span>
                </span>
              </label>
            );
          })}
        </div>
      </div>
    </Sheet>
  );
}

/** Painel: projetos do carrossel do site (ordem, visibilidade e edição). */
export default function SiteProjects({ showToast }: { showToast: (m: string) => void }) {
  const [list, setList] = useState<SiteProject[] | null>(null);
  const [editing, setEditing] = useState<SiteProjectDraft | null>(null);
  const [drag, setDrag] = useState<string | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    orcamentosApi
      .siteProjects()
      .then((r) => setList(r.projects))
      .catch((e) => {
        setList([]);
        setError(e instanceof Error ? e.message : "Falha ao carregar");
      });
  }, []);

  const saveOrder = async (next: SiteProject[]) => {
    setList(next);
    try {
      await orcamentosApi.orderSiteProjects(next.map((p) => p.id));
    } catch {
      showToast("Não consegui salvar a ordem");
    }
  };

  const move = (id: string, dir: -1 | 1) => {
    if (!list) return;
    const i = list.findIndex((p) => p.id === id);
    const j = i + dir;
    if (j < 0 || j >= list.length) return;
    const next = [...list];
    [next[i], next[j]] = [next[j], next[i]];
    void saveOrder(next);
  };

  const dropOn = (targetId: string) => {
    if (!list || !drag || drag === targetId) return;
    const from = list.findIndex((p) => p.id === drag);
    const to = list.findIndex((p) => p.id === targetId);
    const next = [...list];
    const [it] = next.splice(from, 1);
    next.splice(to, 0, it);
    setDrag(null);
    void saveOrder(next);
  };

  const toggleHidden = async (p: SiteProject) => {
    const next = { ...p, hidden: !p.hidden };
    setList((l) => l?.map((x) => (x.id === p.id ? next : x)) ?? l);
    try {
      await orcamentosApi.saveSiteProject(next);
      showToast(next.hidden ? "Escondido do site" : "Visível no site");
    } catch {
      showToast("Falha ao salvar");
    }
  };

  const remove = async (p: SiteProject) => {
    if (!window.confirm(`Apagar "${p.title}" do carrossel?`)) return;
    try {
      await orcamentosApi.deleteSiteProject(p.id);
      setList((l) => l?.filter((x) => x.id !== p.id) ?? l);
      showToast("Projeto apagado");
    } catch {
      showToast("Falha ao apagar");
    }
  };

  const importStatic = async () => {
    try {
      const { projects } = await orcamentosApi.importSiteProjects(STATIC_PROJECTS);
      setList(projects);
      showToast(`${projects.length} projetos importados`);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao importar");
    }
  };

  const visible = list?.filter((p) => !p.hidden).length ?? 0;

  return (
    <section className="grid grid-cols-1 gap-5" aria-label="Projetos do site">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className={pageTitle}>Projetos do site</h1>
          <p className="mt-1 text-sm text-muted">
            O carrossel “Projetos que fiz” do devbossle.com.br. Arraste para mudar a ordem; o primeiro aparece primeiro.
            {list?.length ? ` ${visible} de ${list.length} visíveis.` : ""}
          </p>
        </div>
        <div className="flex gap-2">
          <a className={btn} href={SITE} target="_blank" rel="noopener noreferrer">
            Ver no site ↗
          </a>
          <button type="button" className={btnPrimary} onClick={() => setEditing(blank())}>
            + Novo projeto
          </button>
        </div>
      </header>

      {error ? <p className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger">{error}</p> : null}

      {list === null ? (
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3" aria-hidden>
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-56 animate-pulse rounded-2xl bg-sunken/60" />
          ))}
        </div>
      ) : list.length === 0 ? (
        <div className={`${cardClass} grid justify-items-start gap-3`}>
          <p className="font-semibold">Nenhum projeto cadastrado ainda</p>
          <p className="text-sm text-muted">Enquanto isso, o site mostra os {STATIC_PROJECTS.length} projetos que já estão no código. Importe para editar tudo por aqui.</p>
          <button type="button" className={btnPrimary} onClick={() => void importStatic()}>
            Importar os {STATIC_PROJECTS.length} projetos do site
          </button>
        </div>
      ) : (
        <ol className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Ordem do carrossel">
          {list.map((p, i) => (
            <li
              key={p.id}
              draggable
              onDragStart={(e) => {
                setDrag(p.id);
                e.dataTransfer.effectAllowed = "move";
              }}
              onDragOver={(e) => drag && drag !== p.id && e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                dropOn(p.id);
              }}
              onDragEnd={() => setDrag(null)}
              className={`group grid gap-3 rounded-2xl border bg-surface p-3 transition ${drag === p.id ? "opacity-40" : ""} ${drag && drag !== p.id ? "border-dashed border-accent/50" : "border-line"} ${p.hidden ? "opacity-60" : ""}`}
            >
              <div className="flex items-center gap-2">
                <span className="cursor-grab px-1 text-faint select-none" title="Arraste para reordenar" aria-hidden>
                  ⠿
                </span>
                <span className="grid size-6 place-items-center rounded-full bg-sunken text-xs font-semibold tabular-nums">{i + 1}</span>
                <span className="min-w-0 flex-1 truncate text-sm font-semibold">{p.title}</span>
                {p.hidden ? <span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] text-muted">escondido</span> : null}
                {p.visibility === "private" ? <span className="rounded-full bg-sunken px-2 py-0.5 text-[11px] text-muted">privado</span> : null}
              </div>
              <button type="button" className="text-left" onClick={() => setEditing(p)} aria-label={`Editar ${p.title}`}>
                <CardPreview p={p} compact />
              </button>
              <div className="flex flex-wrap items-center gap-1.5">
                <button type="button" className={btnSm} onClick={() => setEditing(p)}>
                  Editar
                </button>
                <button type="button" className={btnSm} onClick={() => void toggleHidden(p)}>
                  {p.hidden ? "Mostrar" : "Esconder"}
                </button>
                <span className="ml-auto flex gap-1">
                  <button type="button" className={btnSm} disabled={i === 0} onClick={() => move(p.id, -1)} aria-label={`Subir ${p.title}`}>
                    ←
                  </button>
                  <button type="button" className={btnSm} disabled={i === list.length - 1} onClick={() => move(p.id, 1)} aria-label={`Descer ${p.title}`}>
                    →
                  </button>
                  <button type="button" className={btnDangerSm} onClick={() => void remove(p)} aria-label={`Apagar ${p.title}`}>
                    ✕
                  </button>
                </span>
              </div>
            </li>
          ))}
        </ol>
      )}

      {editing ? (
        <Editor
          draft={editing}
          showToast={showToast}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setList((l) => (l?.some((x) => x.id === saved.id) ? l.map((x) => (x.id === saved.id ? saved : x)) : [...(l ?? []), saved]));
            setEditing(null);
          }}
        />
      ) : null}
    </section>
  );
}
