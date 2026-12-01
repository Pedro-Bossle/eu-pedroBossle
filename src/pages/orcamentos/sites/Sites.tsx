import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MODELS } from "../../../data/models";
import pt from "../../../i18n/locales/pt";
import { btn, btnDanger, btnPrimary, btnSm, cardClass, inputClass, labelClass, tabItem, tabList } from "../panelStyles";
import Icon from "../ui/Icon";
import Select from "../ui/Select";
import { deleteDraft, getDraft, listDrafts, newDraftId, saveDraft, type SiteDraft } from "./drafts";
import {
  EDIT_ATTR,
  SAMPLE_WHATSAPP,
  TEMPLATE_BASE,
  annotate,
  byId,
  exportHtml,
  firstFamily,
  fontStack,
  hasOwnText,
  imageToDataUrl,
  parseHtml,
  previewHtml,
  readImages,
  readOverrides,
  readVars,
  replaceEverywhere,
  replaceUrl,
  serialize,
  slugify,
  writeFontLink,
  writeOverrides,
  type CssVar,
} from "./templateDoc";

type Props = { showToast: (msg: string) => void };

const modelName = (id: string) => (pt.models.items as Record<string, { name: string; niche: string }>)[id]?.name ?? id;
const modelNiche = (id: string) => (pt.models.items as Record<string, { name: string; niche: string }>)[id]?.niche ?? "";

const fmtWhen = (iso: string) =>
  new Date(iso).toLocaleString("pt-BR", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

function download(name: string, html: string) {
  const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

// ---------- Galeria ----------

export default function Sites({ showToast }: Props) {
  const [drafts, setDrafts] = useState<SiteDraft[] | null>(null);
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

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const start = async (modelId: string) => {
    setBusy(modelId);
    try {
      const res = await fetch(`${TEMPLATE_BASE}${modelId}.html`);
      if (!res.ok) throw new Error("Modelo não encontrado");
      const doc = parseHtml(await res.text());
      annotate(doc);
      const draft: SiteDraft = {
        id: newDraftId(),
        modelId,
        name: `${modelName(modelId)} (cópia)`,
        html: serialize(doc),
        updatedAt: new Date().toISOString(),
      };
      await saveDraft(draft);
      setOpenId(draft.id);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao abrir o modelo");
    } finally {
      setBusy("");
    }
  };

  const duplicate = async (d: SiteDraft) => {
    await saveDraft({ ...d, id: newDraftId(), name: `${d.name} (cópia)`, updatedAt: new Date().toISOString() });
    await load();
  };

  if (openId) {
    return (
      <Editor
        key={openId}
        id={openId}
        showToast={showToast}
        onClose={() => {
          setOpenId("");
          void load();
        }}
      />
    );
  }

  return (
    <section className="grid grid-cols-1 gap-8" aria-labelledby="sites-title">
      <header>
        <p className="text-sm font-medium text-muted">Vendas</p>
        <h1 id="sites-title" className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
          Modelos de site
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-muted">
          Escolha um modelo, troque cores, fontes, textos, fotos e logo direto na página e baixe um .html pronto para mandar ao
          cliente. As animações continuam funcionando.
        </p>
      </header>

      {drafts?.length ? (
        <section className="grid grid-cols-1 gap-3" aria-labelledby="drafts-title">
          <h2 id="drafts-title" className="text-base font-semibold">
            Seus sites
          </h2>
          <ul className="grid grid-cols-1 gap-2 md:grid-cols-2 xl:grid-cols-3">
            {drafts.map((d) => (
              <li key={d.id} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3">
                <img
                  src={MODELS.find((m) => m.id === d.modelId)?.image}
                  alt=""
                  className="size-14 shrink-0 rounded-lg border border-line object-cover object-top"
                />
                <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setOpenId(d.id)}>
                  <span className="block truncate font-medium">{d.name}</span>
                  <span className="block truncate text-xs text-muted">
                    {modelName(d.modelId)} · {fmtWhen(d.updatedAt)}
                  </span>
                </button>
                <span className="flex shrink-0 gap-1">
                  <button type="button" className={btnSm} onClick={() => void duplicate(d)} aria-label={`Duplicar ${d.name}`}>
                    Duplicar
                  </button>
                  <button
                    type="button"
                    className={`${btnSm} text-danger`}
                    aria-label={`Excluir ${d.name}`}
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

      <section className="grid grid-cols-1 gap-3" aria-labelledby="models-title">
        <h2 id="models-title" className="text-base font-semibold">
          Começar de um modelo
        </h2>
        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {MODELS.map((m) => (
            <li key={m.id}>
              <button
                type="button"
                disabled={Boolean(busy)}
                onClick={() => void start(m.id)}
                className="group block w-full overflow-hidden rounded-2xl border border-line bg-surface text-left transition-[border-color,transform] hover:-translate-y-0.5 hover:border-line-strong disabled:opacity-60"
              >
                <span className="block aspect-[16/10] overflow-hidden bg-sunken">
                  <img
                    src={m.image}
                    alt=""
                    loading="lazy"
                    className="size-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]"
                  />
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
    </section>
  );
}

// ---------- Editor ----------

const FONTS: { family: string; kind: "serif" | "sans" | "display" }[] = [
  { family: "Inter", kind: "sans" },
  { family: "DM Sans", kind: "sans" },
  { family: "Manrope", kind: "sans" },
  { family: "Outfit", kind: "sans" },
  { family: "Figtree", kind: "sans" },
  { family: "Plus Jakarta Sans", kind: "sans" },
  { family: "Poppins", kind: "sans" },
  { family: "Montserrat", kind: "sans" },
  { family: "Space Grotesk", kind: "sans" },
  { family: "Hanken Grotesk", kind: "sans" },
  { family: "IBM Plex Sans", kind: "sans" },
  { family: "Archivo", kind: "sans" },
  { family: "Bricolage Grotesque", kind: "display" },
  { family: "Syne", kind: "display" },
  { family: "Anton", kind: "display" },
  { family: "Bebas Neue", kind: "display" },
  { family: "Big Shoulders Display", kind: "display" },
  { family: "Unbounded", kind: "display" },
  { family: "Fraunces", kind: "serif" },
  { family: "Playfair Display", kind: "serif" },
  { family: "Cormorant Garamond", kind: "serif" },
  { family: "Newsreader", kind: "serif" },
  { family: "Instrument Serif", kind: "serif" },
  { family: "Bodoni Moda", kind: "serif" },
  { family: "Lora", kind: "serif" },
  { family: "DM Serif Display", kind: "serif" },
];

const FALLBACK = { serif: "Georgia,serif", sans: "system-ui,sans-serif", display: "system-ui,sans-serif" } as const;

type Device = "desktop" | "tablet" | "mobile";
const DEVICE_W: Record<Device, string> = { desktop: "100%", tablet: "820px", mobile: "390px" };
type PanelTab = "estilo" | "conteudo" | "item";

const toHex = (v: string) => {
  const m = v.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  return m[1].length === 3 ? `#${m[1].replace(/./g, (c) => c + c)}` : `#${m[1]}`;
};

const prettyVar = (name: string) => name.replace(/^--/, "").replace(/[-_]/g, " ");

const pickFile = (accept: string) =>
  new Promise<File | null>((ok) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = () => ok(input.files?.[0] ?? null);
    input.click();
  });

const TAG_LABEL: Record<string, string> = {
  h1: "Título principal",
  h2: "Título",
  h3: "Subtítulo",
  p: "Parágrafo",
  a: "Link",
  button: "Botão",
  img: "Imagem",
  li: "Item de lista",
  span: "Texto",
  strong: "Destaque",
  em: "Itálico",
  small: "Texto pequeno",
  label: "Rótulo",
  section: "Seção",
  header: "Cabeçalho",
  footer: "Rodapé",
  nav: "Menu",
  div: "Bloco",
  svg: "Ícone",
};

function Editor({ id, onClose, showToast }: { id: string; onClose: () => void; showToast: (m: string) => void }) {
  const srcRef = useRef<Document | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const modeRef = useRef<"edit" | "browse">("edit");
  const history = useRef<{ list: string[]; at: number }>({ list: [], at: -1 });
  const saveTimer = useRef<number | undefined>(undefined);
  const scrollRef = useRef(0);

  const [draft, setDraft] = useState<SiteDraft | null>(null);
  const [srcdoc, setSrcdoc] = useState("");
  const [mode, setMode] = useState<"edit" | "browse">("edit");
  const [device, setDevice] = useState<Device>("desktop");
  const [tab, setTab] = useState<PanelTab>("estilo");
  const [vars, setVars] = useState<CssVar[]>([]);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [images, setImages] = useState<string[]>([]);
  const [sel, setSel] = useState<{ id: string; tag: string; href: string; src: string; alt: string; text: boolean } | null>(null);
  const [whats, setWhats] = useState("");
  const [find, setFind] = useState("");
  const [repl, setRepl] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState({ undo: false, redo: false });
  const syncHist = () => setHist({ undo: history.current.at > 0, redo: history.current.at < history.current.list.length - 1 });

  const frameDoc = () => frameRef.current?.contentDocument ?? null;

  /** Recarrega a prévia a partir do fonte (mantém a rolagem). */
  const rerender = useCallback(() => {
    if (!srcRef.current) return;
    scrollRef.current = frameRef.current?.contentWindow?.scrollY ?? 0;
    setSrcdoc(previewHtml(srcRef.current));
  }, []);

  /** Relê do fonte o que os painéis mostram. */
  const refreshPanels = useCallback(() => {
    const doc = srcRef.current;
    if (!doc) return;
    setVars(readVars(doc));
    setOverrides(readOverrides(doc));
    setImages(readImages(doc).map((i) => i.url));
    const wa = serialize(doc).match(/wa\.me\/(\d{10,15})/);
    setWhats(wa ? wa[1] : "");
  }, []);

  /** Registra o estado atual: histórico (desfazer) e salvamento automático. */
  const commit = useCallback(() => {
    const doc = srcRef.current;
    if (!doc) return;
    const html = serialize(doc);
    const h = history.current;
    if (h.list[h.at] !== html) {
      h.list = [...h.list.slice(0, h.at + 1), html].slice(-60);
      h.at = h.list.length - 1;
      syncHist();
    }
    window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(async () => {
      setDraft((d) => {
        if (d) {
          const next = { ...d, html, updatedAt: new Date().toISOString() };
          void saveDraft(next)
            .then(() => setSaved(new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })))
            .catch(() => showToast("Não foi possível salvar o rascunho neste navegador"));
          return next;
        }
        return d;
      });
    }, 700);
  }, [showToast]);

  // Abre o rascunho
  useEffect(() => {
    let alive = true;
    getDraft(id)
      .then((d) => {
        if (!alive || !d) return;
        const doc = parseHtml(d.html);
        annotate(doc);
        srcRef.current = doc;
        history.current = { list: [serialize(doc)], at: 0 };
        setDraft(d);
        refreshPanels();
        setSrcdoc(previewHtml(doc));
      })
      .catch(() => showToast("Rascunho não encontrado"));
    return () => {
      alive = false;
      window.clearTimeout(saveTimer.current);
    };
  }, [id, refreshPanels, showToast]);

  useEffect(() => {
    modeRef.current = mode;
    const d = frameDoc();
    d?.querySelectorAll("[data-de-hover],[data-de-sel]").forEach((el) => {
      el.removeAttribute("data-de-hover");
      if (mode === "browse") el.removeAttribute("data-de-sel");
    });
  }, [mode]);

  /** Copia o conteúdo editado na prévia para o fonte (sem as marcas do editor). */
  const syncText = (el: HTMLElement) => {
    const sid = el.getAttribute(EDIT_ATTR);
    const target = sid && srcRef.current ? byId(srcRef.current, sid) : null;
    if (!target) return;
    const clone = el.cloneNode(true) as HTMLElement;
    [clone, ...Array.from(clone.querySelectorAll("*"))].forEach((n) => {
      n.removeAttribute("data-de-hover");
      n.removeAttribute("data-de-sel");
      n.removeAttribute("contenteditable");
    });
    target.innerHTML = clone.innerHTML;
  };

  const select = useCallback((el: HTMLElement | null) => {
    const d = frameDoc();
    d?.querySelectorAll("[data-de-sel]").forEach((x) => x.removeAttribute("data-de-sel"));
    if (!el) {
      setSel(null);
      return;
    }
    el.setAttribute("data-de-sel", "");
    const tag = el.tagName.toLowerCase();
    setSel({
      id: el.getAttribute(EDIT_ATTR) ?? "",
      tag,
      href: el.closest("a")?.getAttribute("href") ?? "",
      src: tag === "img" ? (el.getAttribute("src") ?? "") : "",
      alt: tag === "img" ? (el.getAttribute("alt") ?? "") : "",
      text: hasOwnText(el),
    });
    setTab("item");
  }, []);

  /** Liga a prévia: seleção, edição de texto no lugar, sem navegar ao clicar. */
  const onFrameLoad = () => {
    const d = frameDoc();
    const w = frameRef.current?.contentWindow;
    if (!d || !w) return;
    if (scrollRef.current) w.scrollTo(0, scrollRef.current);
    const editable = (t: EventTarget | null) =>
      t && typeof (t as Element).closest === "function" ? (t as Element).closest<HTMLElement>(`[${EDIT_ATTR}]`) : null;

    d.addEventListener("mouseover", (e) => {
      if (modeRef.current !== "edit") return;
      d.querySelectorAll("[data-de-hover]").forEach((x) => x.removeAttribute("data-de-hover"));
      editable(e.target)?.setAttribute("data-de-hover", "");
    });
    d.addEventListener("mouseleave", () => d.querySelectorAll("[data-de-hover]").forEach((x) => x.removeAttribute("data-de-hover")));
    d.addEventListener(
      "click",
      (e) => {
        if (modeRef.current !== "edit") return;
        const el = editable(e.target);
        const inEditing = (e.target as Element).closest?.("[contenteditable=true]");
        if (inEditing) return; // clicando dentro do texto em edição: deixa posicionar o cursor
        e.preventDefault();
        e.stopPropagation();
        if (!el) return;
        select(el);
        if (hasOwnText(el)) {
          el.setAttribute("contenteditable", "true");
          el.focus();
        }
      },
      true,
    );
    d.addEventListener("submit", (e) => modeRef.current === "edit" && e.preventDefault(), true);
    d.addEventListener("input", (e) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[contenteditable=true]");
      if (el) syncText(el);
    });
    d.addEventListener("paste", (e) => {
      const el = (e.target as Element).closest?.("[contenteditable=true]");
      if (!el) return;
      e.preventDefault();
      d.execCommand("insertText", false, e.clipboardData?.getData("text/plain") ?? "");
    });
    d.addEventListener("focusout", (e) => {
      const el = e.target as HTMLElement;
      if (el.getAttribute?.("contenteditable") !== "true") return;
      syncText(el);
      el.removeAttribute("contenteditable");
      commit();
    });
    d.addEventListener("keydown", (e) => {
      const el = (e.target as Element).closest?.<HTMLElement>("[contenteditable=true]");
      if (el && e.key === "Escape") el.blur();
    });
  };

  // ---------- Ações ----------

  const setVar = (name: string, value: string) => {
    const doc = srcRef.current;
    if (!doc) return;
    const next = { ...overrides, [name]: value };
    setOverrides(next);
    writeOverrides(doc, next);
    const d = frameDoc();
    if (d) writeOverrides(d, next);
  };

  const setFont = (v: CssVar, family: string) => {
    const doc = srcRef.current;
    if (!doc) return;
    const next = { ...overrides };
    if (family === firstFamily(v.value)) delete next[v.name];
    else {
      const kind = FONTS.find((f) => f.family === family)?.kind ?? "sans";
      next[v.name] = fontStack(family, FALLBACK[kind]);
    }
    const families = Object.entries(next)
      .filter(([k]) => vars.some((x) => x.name === k && x.kind === "font"))
      .map(([, val]) => firstFamily(val));
    setOverrides(next);
    for (const d of [doc, frameDoc()]) {
      if (!d) continue;
      writeOverrides(d, next);
      writeFontLink(d, families);
    }
    commit();
  };

  const resetStyle = () => {
    const doc = srcRef.current;
    if (!doc) return;
    setOverrides({});
    for (const d of [doc, frameDoc()]) {
      if (!d) continue;
      writeOverrides(d, {});
      writeFontLink(d, []);
    }
    commit();
  };

  const swapImage = async (url: string) => {
    const file = await pickFile("image/*");
    if (!file || !srcRef.current) return;
    try {
      const data = await imageToDataUrl(file);
      replaceUrl(srcRef.current, url, data);
      const d = frameDoc();
      if (d) replaceUrl(d, url, data);
      refreshPanels();
      if (sel?.src === url) setSel({ ...sel, src: data });
      commit();
    } catch {
      showToast("Não consegui ler essa imagem");
    }
  };

  /** Troca o conteúdo do item selecionado por uma imagem (logo). */
  const imageIntoSelected = async () => {
    if (!sel || !srcRef.current) return;
    const file = await pickFile("image/*");
    if (!file) return;
    const data = await imageToDataUrl(file, 800);
    const html = `<img src="${data}" alt="Logo" style="height:1.4em;width:auto;max-width:100%;display:block;object-fit:contain">`;
    const target = byId(srcRef.current, sel.id);
    if (!target) return;
    target.innerHTML = html;
    annotate(srcRef.current);
    commit();
    rerender();
    refreshPanels();
    setSel(null);
    showToast("Imagem aplicada no lugar do texto.");
  };

  const editAttr = (name: "href" | "alt", value: string) => {
    if (!sel || !srcRef.current) return;
    const apply = (doc: Document | null) => {
      const el = doc ? byId(doc, sel.id) : null;
      if (!el) return;
      const t = name === "href" ? el.closest("a") : el;
      t?.setAttribute(name, value);
    };
    apply(srcRef.current);
    apply(frameDoc());
    setSel({ ...sel, [name]: value });
  };

  const removeSelected = () => {
    if (!sel || !srcRef.current) return;
    byId(srcRef.current, sel.id)?.remove();
    const d = frameDoc();
    if (d) byId(d, sel.id)?.remove();
    setSel(null);
    refreshPanels();
    commit();
  };

  const selectParent = () => {
    const d = frameDoc();
    if (!sel || !d) return;
    const parent = byId(d, sel.id)?.parentElement?.closest<HTMLElement>(`[${EDIT_ATTR}]`);
    if (parent) select(parent);
  };

  const selectLogo = () => {
    const d = frameDoc();
    if (!d) return;
    const el =
      d.querySelector<HTMLElement>(`header [class*="brand"], header [class*="logo"], [class*="brand"], [class*="logo"]`) ??
      d.querySelector<HTMLElement>(`header a, nav a`);
    if (!el) return showToast("Não achei o logo; clique nele na página.");
    el.scrollIntoView({ block: "center" });
    select(el.closest<HTMLElement>(`[${EDIT_ATTR}]`));
  };

  const applyReplace = (from: string, to: string, label: string) => {
    if (!srcRef.current || !from) return;
    const n = replaceEverywhere(srcRef.current, from, to);
    if (!n) return showToast(`Não encontrei “${from}”.`);
    commit();
    rerender();
    refreshPanels();
    showToast(`${label}: ${n} troca${n > 1 ? "s" : ""}.`);
  };

  const undo = (dir: -1 | 1) => {
    const h = history.current;
    const at = h.at + dir;
    if (at < 0 || at >= h.list.length) return;
    h.at = at;
    syncHist();
    const doc = parseHtml(h.list[at]);
    srcRef.current = doc;
    setSel(null);
    refreshPanels();
    rerender();
    commit();
  };

  const rename = (name: string) => {
    setDraft((d) => (d ? { ...d, name } : d));
  };
  useEffect(() => {
    if (!draft) return;
    const t = window.setTimeout(() => void saveDraft({ ...draft, updatedAt: new Date().toISOString() }), 500);
    return () => window.clearTimeout(t);
  }, [draft?.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const doExport = async (open: boolean) => {
    if (!srcRef.current || !draft) return;
    setBusy(true);
    try {
      const html = await exportHtml(srcRef.current);
      if (open) {
        const url = URL.createObjectURL(new Blob([html], { type: "text/html;charset=utf-8" }));
        window.open(url, "_blank", "noopener");
        setTimeout(() => URL.revokeObjectURL(url), 60_000);
      } else {
        download(`${slugify(draft.name)}.html`, html);
        showToast(`Baixado (${Math.round(html.length / 1024)} KB). Abre em qualquer navegador ou hospedagem.`);
      }
    } finally {
      setBusy(false);
    }
  };

  // Atalhos: Ctrl+Z / Ctrl+Shift+Z
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      const t = e.target as HTMLElement;
      if (t.closest("input,textarea,[contenteditable=true]")) return;
      e.preventDefault();
      undo(e.shiftKey ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  const colors = useMemo(() => vars.filter((v) => v.kind === "color"), [vars]);
  const fonts = useMemo(() => vars.filter((v) => v.kind === "font"), [vars]);
  if (!draft) return <div className="h-[70vh] animate-pulse rounded-2xl bg-sunken/60" aria-hidden />;

  return (
    <section className="grid grid-cols-1 gap-4" aria-label={`Editor: ${draft.name}`}>
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btnSm} onClick={onClose}>
          ← Modelos
        </button>
        <input
          className={`${inputClass} !min-h-9 min-w-0 flex-1 !py-1.5 font-medium sm:max-w-xs`}
          value={draft.name}
          onChange={(e) => rename(e.target.value)}
          aria-label="Nome do site"
        />
        <span className="hidden text-xs text-faint sm:inline">{saved ? `Salvo às ${saved}` : "Salvo no navegador"}</span>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <span className="flex gap-1">
            <button type="button" className={btnSm} disabled={!hist.undo} onClick={() => undo(-1)} title="Desfazer (Ctrl+Z)">
              Desfazer
            </button>
            <button type="button" className={btnSm} disabled={!hist.redo} onClick={() => undo(1)} title="Refazer (Ctrl+Shift+Z)">
              Refazer
            </button>
          </span>
          <button type="button" className={btn} disabled={busy} onClick={() => void doExport(true)}>
            Ver como cliente
          </button>
          <button type="button" className={btnPrimary} disabled={busy} onClick={() => void doExport(false)}>
            {busy ? "Gerando…" : "Baixar .html"}
          </button>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        {/* Prévia */}
        <div className="grid min-w-0 grid-cols-1 gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className={tabList} role="group" aria-label="Modo">
              <button type="button" className={tabItem(mode === "edit")} aria-pressed={mode === "edit"} onClick={() => setMode("edit")}>
                Editar
              </button>
              <button type="button" className={tabItem(mode === "browse")} aria-pressed={mode === "browse"} onClick={() => setMode("browse")}>
                Navegar
              </button>
            </div>
            <div className={`${tabList} hidden sm:flex`} role="group" aria-label="Tamanho da tela">
              {(["desktop", "tablet", "mobile"] as Device[]).map((dv) => (
                <button key={dv} type="button" className={tabItem(device === dv)} aria-pressed={device === dv} onClick={() => setDevice(dv)}>
                  {dv === "desktop" ? "Computador" : dv === "tablet" ? "Tablet" : "Celular"}
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-muted">
            {mode === "edit"
              ? "Clique num texto para escrever por cima. Clique numa imagem ou bloco para ver as opções no painel "Selecionado"."
              : "Modo navegar: clique e role como o cliente vai ver, com as animações."}
          </p>
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-sunken/50 p-0 sm:p-3">
            <iframe
              ref={frameRef}
              title="Prévia do site"
              srcDoc={srcdoc}
              onLoad={onFrameLoad}
              className="mx-auto block h-[65vh] rounded-xl border border-line bg-white shadow-float transition-[width] duration-300 lg:h-[calc(100dvh-15rem)]"
              style={{ width: DEVICE_W[device], maxWidth: "100%" }}
            />
          </div>
        </div>

        {/* Painel */}
        <aside className={`${cardClass} !p-4 min-w-0 self-start lg:sticky lg:top-4 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto`}>
          <div className={`${tabList} mb-4`} role="tablist" aria-label="Opções">
            {(
              [
                ["estilo", "Cores e fontes"],
                ["conteudo", "Conteúdo"],
                ["item", "Selecionado"],
              ] as const
            ).map(([k, label]) => (
              <button key={k} type="button" role="tab" aria-selected={tab === k} className={`${tabItem(tab === k)} flex-1`} onClick={() => setTab(k)}>
                {label}
              </button>
            ))}
          </div>

          {tab === "estilo" ? (
            <div className="grid grid-cols-1 gap-6">
              <div className="grid grid-cols-1 gap-2">
                <p className={labelClass}>Cores</p>
                {colors.map((v) => {
                  const value = overrides[v.name] ?? v.value;
                  const hex = toHex(value);
                  return (
                    <label key={v.name} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2">
                      <span className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-line" style={{ background: value }}>
                        {hex ? (
                          <input
                            type="color"
                            value={hex}
                            onChange={(e) => setVar(v.name, e.target.value)}
                            onBlur={commit}
                            className="absolute inset-0 size-full cursor-pointer opacity-0"
                            aria-label={`Cor ${prettyVar(v.name)}`}
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-sm capitalize">{prettyVar(v.name)}</span>
                      <input
                        className="w-28 rounded-md border border-transparent bg-transparent px-1.5 py-1 text-right font-mono text-xs text-muted hover:border-line focus:border-accent focus:outline-none"
                        value={value}
                        onChange={(e) => setVar(v.name, e.target.value)}
                        onBlur={commit}
                        aria-label={`Valor da cor ${prettyVar(v.name)}`}
                      />
                    </label>
                  );
                })}
              </div>

              {fonts.length ? (
                <div className="grid grid-cols-1 gap-3">
                  <p className={labelClass}>Fontes</p>
                  {fonts.map((v) => {
                    const original = firstFamily(v.value);
                    const current = firstFamily(overrides[v.name] ?? v.value);
                    const options = [
                      { value: original, label: original, hint: "original" },
                      ...FONTS.filter((f) => f.family !== original).map((f) => ({
                        value: f.family,
                        label: f.family,
                        hint: f.kind === "serif" ? "serifa" : f.kind === "display" ? "títulos" : "sem serifa",
                      })),
                    ];
                    return (
                      <div key={v.name} className="grid grid-cols-1 gap-1">
                        <span className="text-xs capitalize text-muted">{prettyVar(v.name)}</span>
                        <Select ariaLabel={`Fonte ${prettyVar(v.name)}`} value={current} onChange={(f) => setFont(v, f)} options={options} searchable />
                      </div>
                    );
                  })}
                </div>
              ) : null}

              <button type="button" className={btnSm} onClick={resetStyle} disabled={!Object.keys(overrides).length}>
                Voltar cores e fontes originais
              </button>
            </div>
          ) : null}

          {tab === "conteudo" ? (
            <div className="grid grid-cols-1 gap-6">
              <form
                className="grid grid-cols-1 gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  const digits = (new FormData(e.currentTarget).get("wa") as string).replace(/\D/g, "");
                  const full = digits.length <= 11 ? `55${digits}` : digits;
                  if (full.length < 12) return showToast("WhatsApp com DDD, ex.: (54) 99999-0000");
                  applyReplace(whats || SAMPLE_WHATSAPP, full, "WhatsApp trocado");
                }}
              >
                <label htmlFor="wa" className={labelClass}>
                  WhatsApp do cliente
                </label>
                <div className="flex gap-2">
                  <input id="wa" name="wa" className={inputClass} placeholder="(54) 99999-0000" inputMode="tel" />
                  <button type="submit" className={btnSm}>
                    Aplicar
                  </button>
                </div>
                <p className="text-xs text-faint">Troca o número em todos os botões e mensagens. Atual: {whats || "não encontrado"}</p>
              </form>

              <form
                className="grid grid-cols-1 gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyReplace(find, repl, "Substituído");
                }}
              >
                <p className={labelClass}>Localizar e substituir</p>
                <input className={inputClass} value={find} onChange={(e) => setFind(e.target.value)} placeholder="Ex.: Navalha & Cia" aria-label="Localizar" />
                <input className={inputClass} value={repl} onChange={(e) => setRepl(e.target.value)} placeholder="Nome do cliente" aria-label="Substituir por" />
                <button type="submit" className={btnSm} disabled={!find}>
                  Substituir em todo o site
                </button>
                <p className="text-xs text-faint">Bom para o nome do negócio, cidade, endereço e e-mail: troca em textos, títulos e mensagens.</p>
              </form>

              <div className="grid grid-cols-1 gap-2">
                <p className={labelClass}>Logo</p>
                <button type="button" className={btnSm} onClick={selectLogo}>
                  Selecionar o logo do topo
                </button>
              </div>

              <div className="grid grid-cols-1 gap-2">
                <p className={labelClass}>Fotos ({images.length})</p>
                {images.length ? (
                  <ul className="grid grid-cols-2 gap-2">
                    {images.map((url) => (
                      <li key={url}>
                        <button
                          type="button"
                          onClick={() => void swapImage(url)}
                          className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-sunken"
                          title="Trocar foto"
                        >
                          <img src={url.startsWith("data:") ? url : new URL(url, new URL(TEMPLATE_BASE, location.origin)).href} alt="" className="size-full object-cover" />
                          <span className="absolute inset-0 grid place-items-center bg-ink/55 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            Trocar
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">Este modelo não usa fotos.</p>
                )}
              </div>
            </div>
          ) : null}

          {tab === "item" ? (
            sel ? (
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">{TAG_LABEL[sel.tag] ?? `<${sel.tag}>`}</p>
                  <button type="button" className={btnSm} onClick={selectParent}>
                    Selecionar o bloco de fora
                  </button>
                </div>
                {sel.text ? <p className="rounded-lg bg-sunken/60 px-3 py-2 text-sm text-muted">Escreva direto na página. Esc termina a edição.</p> : null}

                {sel.tag === "img" ? (
                  <div className="grid grid-cols-1 gap-2">
                    <img
                      src={sel.src.startsWith("data:") ? sel.src : new URL(sel.src, new URL(TEMPLATE_BASE, location.origin)).href}
                      alt=""
                      className="max-h-40 w-full rounded-xl border border-line object-cover"
                    />
                    <button type="button" className={btnPrimary} onClick={() => void swapImage(sel.src)}>
                      Trocar imagem
                    </button>
                    <label className="grid grid-cols-1 gap-1">
                      <span className={labelClass}>Descrição (acessibilidade e Google)</span>
                      <input className={inputClass} value={sel.alt} onChange={(e) => editAttr("alt", e.target.value)} onBlur={commit} />
                    </label>
                  </div>
                ) : null}

                {sel.href || sel.tag === "a" ? (
                  <label className="grid grid-cols-1 gap-1">
                    <span className={labelClass}>Link</span>
                    <input className={inputClass} value={sel.href} onChange={(e) => editAttr("href", e.target.value)} onBlur={commit} placeholder="https://…" />
                  </label>
                ) : null}

                {sel.tag !== "img" ? (
                  <button type="button" className={btn} onClick={() => void imageIntoSelected()}>
                    <Icon d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5" className="size-4" />
                    Trocar por imagem (logo)
                  </button>
                ) : null}

                <button type="button" className={btnDanger} onClick={removeSelected}>
                  Remover da página
                </button>
              </div>
            ) : (
              <p className="text-sm text-muted">
                Clique em qualquer texto, imagem ou bloco na prévia (modo Editar) para ver as opções aqui.
              </p>
            )
          ) : null}
        </aside>
      </div>
    </section>
  );
}
