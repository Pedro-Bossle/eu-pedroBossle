import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { orcamentosApi } from "../../../lib/orcamentos/api";
import type {
  BrandKit,
  BrandKitDraft,
  OrcamentoClient,
} from "../../../types/orcamentos";
import {
  btnPrimary,
  btnSm,
  cardClass,
  inputClass,
  tabItem,
  tabList,
} from "../panelStyles";
import Icon from "../ui/Icon";
import Select from "../ui/Select";
import {
  findLogo,
  kitFromDoc,
  kitOverrides,
  templateBusinessName,
} from "./brand";
import {
  editorUrl,
  openSiteChannel,
  previewUrl,
  type SiteMsg,
} from "./channel";
import { getDraft, newDraftId, saveBlock, saveDraft, type SiteDraft } from "./drafts";
import { FONT_FALLBACK, FONTS, fontKind, fontOptions } from "./fonts";
import {
  cleanInnerHtml,
  clearEditorMarks,
  frameLeftTemplate,
  markSelected,
  safeFragmentHtml,
  wireFrame,
} from "./frame";
import { KitSheet, KitSwatches } from "./Kits";
import { DEVICE_W, emptyKit, type Device } from "./shared";
import { BlocksPanel, IconPicker, MotionControls } from "./builder/BuilderPanels";
import { createOverlay, freeCanvasOf, placement, type DropTarget, type GridCell, type Overlay, type OverlayAction, type StyleProps, type TextCmd } from "./overlay";
import { ElementsPanel, UploadsPanel, type LibraryPayload } from "./builder/LibraryPanels";
import { ELEMENTS, wrapInSection } from "./builder/elements";
import type { LayerAction } from "./panels/StructurePanel";
import StructurePanel from "./panels/StructurePanel";
import GridControls from "./panels/GridControls";
import FreeControls, { type FreeInfo } from "./panels/FreeControls";
import ItemColors, { type ItemColorValues } from "./panels/ItemColors";
import Fold from "./panels/Fold";
import { readOutline, type OutlineItem } from "./panels/outline";
import QuickMenu from "../ui/QuickMenu";
import { ensureBuilderKit, refreshBuilderKit } from "./builder/kit";
import { iconSvg } from "./builder/icons";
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

type PanelTab = "adicionar" | "elementos" | "uploads" | "estrutura" | "item" | "aparencia" | "dados";
type Sel = {
  id: string;
  /** É uma tela livre (data-free)? Altura atual. */
  free: { h: number } | null;
  /** Está solto dentro de uma tela livre? Posição e camada. */
  inFree: FreeInfo | null;
  tag: string;
  href: string;
  src: string;
  alt: string;
  text: boolean;
  anim: string;
  delay: string;
  hover: string;
  isSvg: boolean;
  /** Tamanho e posição (estilo inline) */
  width: string;
  fontSize: number;
  height: number;
  align: string;
  textual: boolean;
  /** Cores e cantos próprios do item (estilo no próprio elemento). */
  colors: ItemColorValues;
  /** Parece logo/marca (texto curto ou classe brand/logo): oferece trocar por imagem. */
  logoLike: boolean;
  /** Seção (filha do body) que contém o item, para a Estrutura. */
  topId: string;
  /** É uma grade (data-grid)? Colunas, altura mínima da linha e espaço. */
  grid: { cols: number; rowH: number; gap: number } | null;
  /** Está dentro de uma grade? Posição atual e quantas colunas a grade tem. */
  inGrid: GridCell | null;
  parentCols: number;
  container: boolean;
};

/** Painéis da coluna da direita: o que cada um faz, em uma linha. */
const PANELS: { id: PanelTab; label: string; icon: string; hint: string }[] = [
  { id: "adicionar", label: "Seções", icon: "M12 5v14M5 12h14", hint: "Seções prontas (e por nicho) para colocar na página. Entram depois da seção selecionada." },
  { id: "elementos", label: "Elementos", icon: "M4 4h7v7H4zM17.5 4a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7zM4 20l3.5-6 3.5 6zM13 13h7v7h-7z", hint: "Textos, botões, formas, ícones, vídeo, mapa e espaço. Arraste para a página ou clique." },
  { id: "uploads", label: "Uploads", icon: "M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3", hint: "Suas imagens, guardadas neste navegador para usar em qualquer site." },
  { id: "estrutura", label: "Camadas", icon: "M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 17.5l10 5 10-5", hint: "Seções e o que tem dentro: clique para selecionar, arraste para reordenar, esconda, trave ou renomeie (duplo clique)." },
  { id: "item", label: "Item", icon: "M4 4h7v7H4zM13 13h7v7h-7zM13 4h7v7h-7z", hint: "O que está selecionado na página: conteúdo, tamanho, animação e organização." },
  { id: "aparencia", label: "Aparência", icon: "M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.9-.6-1.2-.6-2 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4c0-4.8-4-9-9-9zM7.5 11h.01M10.5 7h.01M15.5 8h.01", hint: "Kit de marca do cliente, cores e fontes do site inteiro." },
  { id: "dados", label: "Dados", icon: "M4 7h16M4 12h16M4 17h7", hint: "WhatsApp, nome do negócio e textos em todo o site, logo e fotos." },
];

/** Posição de um item na grade; se ainda for automática, calcula pela posição na tela. */
function placementOf(el: HTMLElement): GridCell {
  const p = placement(el);
  if (p.col && p.row) return p;
  const w = el.ownerDocument.defaultView!;
  const parent = el.parentElement!;
  const cs = w.getComputedStyle(parent);
  const r = el.getBoundingClientRect();
  const pr = parent.getBoundingClientRect();
  const cols = cs.gridTemplateColumns.split(" ").map(parseFloat);
  const rows = cs.gridTemplateRows.split(" ").map(parseFloat);
  const gx = parseFloat(cs.columnGap) || 0;
  const gy = parseFloat(cs.rowGap) || 0;
  const idx = (list: number[], gap: number, from: number) => {
    let at = 0;
    for (let i = 0; i < list.length; i += 1) {
      if (from < at + list[i] / 2) return i;
      at += list[i] + gap;
    }
    return list.length - 1;
  };
  const x = r.left - pr.left - parseFloat(cs.paddingLeft);
  const y = r.top - pr.top - parseFloat(cs.paddingTop);
  const col = idx(cols, gx, x) + 1;
  const row = idx(rows, gy, y) + 1;
  const colEnd = idx(cols, gx, x + r.width - 2) + 1;
  const rowEnd = idx(rows, gy, y + r.height - 2) + 1;
  return { col, row, colSpan: Math.max(1, colEnd - col + 1), rowSpan: Math.max(1, rowEnd - row + 1) };
}

const SIZE_PROPS = ["grid-column", "grid-row", "width", "max-width", "height", "min-height", "font-size", "object-fit", "margin-left", "margin-right", "text-align"];

const toHex = (v: string) => {
  const m = v.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  return m[1].length === 3
    ? `#${m[1].replace(/./g, (c) => c + c)}`
    : `#${m[1]}`;
};
/** Nomes das cores/fontes do construtor em português; as dos modelos ficam como estão. */
const VAR_NAMES: Record<string, string> = {
  "--b-bg": "Fundo",
  "--b-surface": "Cartões",
  "--b-text": "Texto",
  "--b-muted": "Texto secundário",
  "--b-primary": "Principal",
  "--b-on-primary": "Texto sobre a principal",
  "--b-secondary": "Secundária",
  "--b-accent": "Destaque",
  "--b-line": "Linhas e bordas",
  "--b-display": "Títulos",
  "--b-body": "Textos",
};
const prettyVar = (name: string) => VAR_NAMES[name] ?? name.replace(/^--/, "").replace(/[-_]/g, " ");
const assetUrl = (u: string) =>
  u.startsWith("data:")
    ? u
    : new URL(u, new URL(TEMPLATE_BASE, location.origin)).href;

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
  article: "Cartão",
  blockquote: "Depoimento",
  figure: "Figura",
  form: "Formulário",
  input: "Campo",
  textarea: "Campo de texto",
  select: "Lista de opções",
  ul: "Lista",
  ol: "Lista",
  dl: "Lista",
  details: "Pergunta",
  summary: "Pergunta",
  h4: "Subtítulo",
  b: "Destaque",
  i: "Detalhe",
  main: "Conteúdo",
  aside: "Lateral",
  dt: "Rótulo",
  dd: "Informação",
};

/** WhatsApp digitado → só dígitos com 55. */
const waDigits = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d.length <= 11 ? `55${d}` : d;
};

/** Uma amostra por cor na barra de texto. */
const uniquePalette = (list: { label: string; value: string; raw: string }[]) => {
  const seen = new Set<string>();
  return list.filter((p) => !seen.has(p.raw.trim().toLowerCase()) && seen.add(p.raw.trim().toLowerCase())).map(({ label, value }) => ({ label, value }));
};

/** Famílias de fonte trocadas (para o link do Google Fonts). */
const familiesOf = (over: Record<string, string>, vars: CssVar[]) =>
  Object.entries(over)
    .filter(([k]) => vars.some((x) => x.name === k && x.kind === "font"))
    .map(([, v]) => firstFamily(v));

/** Fontes escolhidas item a item (barra de texto), para entrarem no link do Google Fonts. */
const inlineFamilies = (doc: Document) =>
  Array.from(doc.querySelectorAll<HTMLElement>("[style*='font-family']"))
    .map((el) => firstFamily(el.style.fontFamily))
    .filter((f) => FONTS.some((x) => x.family === f));

/** Propriedades copiadas com Ctrl+Alt+C. */
const STYLE_COPY = ["color", "background-color", "background-image", "border-color", "border-style", "border-width", "border-radius", "overflow", "font-family", "font-size", "font-weight", "font-style", "text-decoration-line", "text-align", "box-shadow", "padding"];

/** Imagem como logo dentro de um elemento (sem innerHTML). */
function putImage(doc: Document, el: Element, src: string, alt: string) {
  const img = doc.createElement("img");
  img.setAttribute("src", src);
  img.setAttribute("alt", alt);
  img.setAttribute(
    "style",
    "height:1.4em;width:auto;max-width:100%;display:block;object-fit:contain",
  );
  el.replaceChildren(img);
}

export default function Editor({
  id,
  onClose,
  showToast,
  standalone = false,
  clients = [],
}: {
  id: string;
  onClose: () => void;
  showToast: (m: string) => void;
  standalone?: boolean;
  clients?: OrcamentoClient[];
}) {
  const srcRef = useRef<Document | null>(null);
  const frameRef = useRef<HTMLIFrameElement>(null);
  const modeRef = useRef<"edit" | "browse">("edit");
  const history = useRef<{ list: string[]; at: number }>({ list: [], at: -1 });
  const saveTimer = useRef<number | undefined>(undefined);
  const scrollRef = useRef(0);
  const chan = useRef<ReturnType<typeof openSiteChannel> | null>(null);
  const onMsgRef = useRef<(m: SiteMsg, role: "editor" | "preview") => void>(
    () => {},
  );

  const [draft, setDraft] = useState<SiteDraft | null>(null);
  const [srcdoc, setSrcdoc] = useState("");
  const [mode, setMode] = useState<"edit" | "browse">("edit");
  const [device, setDevice] = useState<Device>("desktop");
  const [tab, setTab] = useState<PanelTab>("adicionar");
  const [outline, setOutline] = useState<OutlineItem[]>([]);
  const [viewMenu, setViewMenu] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const overlayRef = useRef<Overlay | null>(null);
  const reloadRef = useRef(0);
  const actionsRef = useRef<{
    act: (a: OverlayAction) => void;
    move: (a: string, b: string, w: "before" | "after") => void;
    resize: (id: string, p: StyleProps) => void;
    gridDrop: (a: string, g: string, c: GridCell) => void;
    freeDrop: (a: string, f: string, x: number, y: number) => void;
    text: (cmd: TextCmd, value?: string) => void;
    drop: (p: string, t: DropTarget | null, img: string | null) => void;
    palette: () => { label: string; value: string }[];
  }>({ act: () => {}, move: () => {}, resize: () => {}, gridDrop: () => {}, freeDrop: () => {}, text: () => {}, drop: () => {}, palette: () => [] });
  /** Itens a mais na seleção (Shift+clique). */
  const multiRef = useRef<string[]>([]);
  const [multiN, setMultiN] = useState(0);
  const styleClip = useRef<Record<string, string> | null>(null);
  const [vars, setVars] = useState<CssVar[]>([]);
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [images, setImages] = useState<string[]>([]);
  const [sel, setSel] = useState<Sel | null>(null);
  const [whats, setWhats] = useState("");
  const [find, setFind] = useState("");
  const [repl, setRepl] = useState("");
  const [saved, setSaved] = useState("");
  const [busy, setBusy] = useState(false);
  const [hist, setHist] = useState({ undo: false, redo: false });
  const [kits, setKits] = useState<BrandKit[] | null>(null);
  const [kitId, setKitId] = useState("");
  const [parts, setParts] = useState({
    colors: true,
    fonts: true,
    logo: true,
    business: true,
    whatsapp: true,
  });
  const [kitSheet, setKitSheet] = useState<BrandKitDraft | null>(null);
  const [linked, setLinked] = useState(0);
  const [blocksVersion, setBlocksVersion] = useState(0);

  const frameDoc = () => frameRef.current?.contentDocument ?? null;
  const syncHist = () =>
    setHist({
      undo: history.current.at > 0,
      redo: history.current.at < history.current.list.length - 1,
    });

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
    setOutline(readOutline(doc));
    const wa = serialize(doc).match(/wa\.me\/(\d{10,15})/);
    setWhats(wa ? wa[1] : "");
  }, []);

  /** Registra o estado: desfazer, salvamento automático e aviso às outras janelas. */
  const commit = useCallback(
    (broadcast = true) => {
      const doc = srcRef.current;
      if (!doc) return;
      const html = serialize(doc);
      const h = history.current;
      if (h.list[h.at] !== html) {
        h.list = [...h.list.slice(0, h.at + 1), html].slice(-60);
        h.at = h.list.length - 1;
        setHist({ undo: h.at > 0, redo: false });
        setOutline(readOutline(doc));
        if (broadcast) chan.current?.post({ t: "doc", html });
      }
      window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => {
        setDraft((d) => {
          if (!d) return d;
          const next = { ...d, html, updatedAt: new Date().toISOString() };
          void saveDraft(next)
            .then(() =>
              setSaved(
                new Date().toLocaleTimeString("pt-BR", {
                  hour: "2-digit",
                  minute: "2-digit",
                }),
              ),
            )
            .catch(() =>
              showToast("Não foi possível salvar o rascunho neste navegador"),
            );
          return next;
        });
      }, 700);
    },
    [showToast],
  );

  // Abre o rascunho
  useEffect(() => {
    let alive = true;
    getDraft(id)
      .then((d) => {
        if (!alive) return;
        if (!d) return showToast("Site não encontrado neste navegador");
        const doc = parseHtml(d.html);
        refreshBuilderKit(doc);
        annotate(doc);
        srcRef.current = doc;
        history.current = { list: [serialize(doc)], at: 0 };
        setDraft(d);
        refreshPanels();
        setSrcdoc(previewHtml(doc));
      })
      .catch(() => showToast("Não consegui abrir o site"));
    return () => {
      alive = false;
      window.clearTimeout(saveTimer.current);
    };
  }, [id, refreshPanels, showToast]);

  // Canal com as outras janelas (prévia em outro monitor, editor em outra aba)
  useEffect(() => {
    const c = openSiteChannel(id, "editor", (m, role) =>
      onMsgRef.current(m, role),
    );
    chan.current = c;
    c.post({ t: "hello" });
    return () => {
      c.post({ t: "editor-closed" });
      c.close();
      chan.current = null;
    };
  }, [id]);

  useEffect(() => {
    modeRef.current = mode;
    clearEditorMarks(frameDoc(), mode === "browse");
    if (mode === "browse") overlayRef.current?.hide();
  }, [mode]);

  const tabRef = useRef<PanelTab>("adicionar");
  useEffect(() => {
    tabRef.current = tab;
  }, [tab]);

  const select = useCallback(
    (el: HTMLElement | null, from: "local" | "remote" | "keep" = "local") => {
      markSelected(frameDoc(), el);
      if (from === "local" || !el) {
        multiRef.current = [];
        setMultiN(0);
        overlayRef.current?.setExtras([]);
      }
      if (!el) {
        setSel(null);
        overlayRef.current?.hide();
        return;
      }
      if (modeRef.current === "edit") overlayRef.current?.show(el);
      const tag = el.tagName.toLowerCase();
      const cs = el.ownerDocument.defaultView?.getComputedStyle(el);
      setSel({
        id: el.getAttribute(EDIT_ATTR) ?? "",
        tag,
        href: el.closest("a")?.getAttribute("href") ?? "",
        src: tag === "img" ? (el.getAttribute("src") ?? "") : "",
        alt: tag === "img" ? (el.getAttribute("alt") ?? "") : "",
        text: hasOwnText(el),
        anim: el.getAttribute("data-anim") ?? "",
        delay: el.getAttribute("data-delay") ?? "",
        hover: el.getAttribute("data-hover") ?? "",
        isSvg: tag === "svg",
        width: el.style.width,
        fontSize: Math.round(parseFloat(cs?.fontSize ?? "16")),
        height: Math.round(el.getBoundingClientRect().height),
        align: el.style.textAlign || (el.style.marginLeft === "auto" && el.style.marginRight === "auto" ? "center" : el.style.marginLeft === "auto" ? "right" : ""),
        textual: hasOwnText(el) && !el.querySelector("img,svg"),
        logoLike:
          /brand|logo|marca/i.test(`${el.getAttribute("class") ?? ""} ${el.parentElement?.getAttribute("class") ?? ""}`) ||
          (["a", "span", "strong", "b"].includes(tag) && (el.textContent ?? "").trim().length < 30),
        colors: {
          color: el.style.color,
          background: el.style.backgroundColor,
          border: el.style.borderColor,
          radius: el.style.borderRadius ? parseInt(el.style.borderRadius, 10) : null,
          shownColor: cs?.color ?? "",
          shownBackground: cs && cs.backgroundColor !== "rgba(0, 0, 0, 0)" ? cs.backgroundColor : "#ffffff",
        },
        grid: el.hasAttribute("data-grid")
          ? {
              cols: parseInt(el.style.getPropertyValue("--cols"), 10) || 3,
              rowH: parseInt(el.style.getPropertyValue("--row-h"), 10) || 80,
              gap: parseInt(el.style.getPropertyValue("--gap"), 10) || 24,
            }
          : null,
        inGrid: el.parentElement?.hasAttribute("data-grid") ? placementOf(el) : null,
        free: el.hasAttribute("data-free") ? { h: Math.round(parseFloat(el.style.minHeight) || el.getBoundingClientRect().height) } : null,
        inFree: freeCanvasOf(el)
          ? {
              x: el.style.left.endsWith("%") ? parseFloat(el.style.left) : Math.round((el.offsetLeft / el.parentElement!.clientWidth) * 1000) / 10,
              y: Math.round(el.offsetTop),
              z: parseInt(el.style.zIndex, 10) || 0,
            }
          : null,
        parentCols: el.parentElement ? (el.ownerDocument.defaultView?.getComputedStyle(el.parentElement).gridTemplateColumns.split(" ").filter(Boolean).length ?? 1) : 1,
        container: el.children.length > 0 && !["a", "button", "p", "h1", "h2", "h3", "h4", "span", "li", "svg", "img", "label", "summary"].includes(tag),
        topId: (() => {
          let t: Element | null = el;
          while (t?.parentElement && t.parentElement !== el.ownerDocument.body) t = t.parentElement;
          return t?.getAttribute(EDIT_ATTR) ?? "";
        })(),
      });
      // Clique na página abre o painel do item (menos quando a Estrutura está aberta)
      if (from !== "keep" && tabRef.current !== "estrutura") setTab("item");
      if (from !== "remote")
        chan.current?.post({ t: "select", id: el.getAttribute(EDIT_ATTR) });
    },
    [],
  );

  /** Shift+clique: junta (ou tira) o item da seleção. */
  const toggleMulti = (el: HTMLElement) => {
    const id = el.getAttribute(EDIT_ATTR) ?? "";
    const primary = overlayRef.current?.current();
    if (!primary || !primary.isConnected) return select(el);
    if (primary === el || el.contains(primary) || primary.contains(el)) return;
    const list = multiRef.current.includes(id) ? multiRef.current.filter((x) => x !== id) : [...multiRef.current, id];
    multiRef.current = list;
    setMultiN(list.length);
    const d = frameDoc();
    overlayRef.current?.setExtras(d ? list.map((x) => byId(d, x)).filter((x): x is HTMLElement => Boolean(x)) : []);
  };

  /** Copia um texto editado na prévia para o fonte. */
  const syncText = (el: HTMLElement) => {
    const sid = el.getAttribute(EDIT_ATTR);
    const target = sid && srcRef.current ? byId(srcRef.current, sid) : null;
    if (target) target.innerHTML = cleanInnerHtml(el);
  };

  // Mensagens das outras janelas (sempre com o estado atual)
  useEffect(() => {
    onMsgRef.current = (m, role) => {
      const doc = srcRef.current;
      if (!doc) return;
      if (m.t === "hello") {
        chan.current?.post({ t: "doc", html: serialize(doc) });
        setLinked((n) => n + 1);
      } else if (m.t === "text") {
        const target = byId(doc, m.id);
        if (!target) return;
        const html = safeFragmentHtml(doc, m.html);
        target.innerHTML = html;
        const fd = frameDoc();
        const local = fd ? byId(fd, m.id) : null;
        if (local) local.innerHTML = html;
        commit(false);
      } else if (m.t === "select") {
        const el = m.id && frameDoc() ? byId(frameDoc()!, m.id) : null;
        if (el) {
          el.scrollIntoView({ block: "center", behavior: "smooth" });
          select(el, "remote");
        }
      } else if (m.t === "doc" && role === "editor") {
        // Outra aba do editor mexeu no mesmo site: adota a versão dela
        const next = parseHtml(m.html);
        srcRef.current = next;
        commit(false);
        refreshPanels();
        rerender();
      }
    };
  });

  const pendingSel = useRef("");

  const onFrameLoad = () => {
    const w = frameRef.current?.contentWindow;
    // Navegou para fora do modelo (link sem tratar): volta para o modelo
    if (frameLeftTemplate(w)) {
      reloadRef.current += 1;
      if (srcRef.current) setSrcdoc(`${previewHtml(srcRef.current)}<!-- ${reloadRef.current} -->`);
      return;
    }
    const d = frameDoc();
    if (!d || !w) return;
    if (scrollRef.current) w.scrollTo(0, scrollRef.current);
    // Camada de edição (moldura, arrastar, redimensionar, barra flutuante)
    overlayRef.current = createOverlay(d, w, {
      onAction: (a) => actionsRef.current.act(a),
      onMove: (a, b, where) => actionsRef.current.move(a, b, where),
      onGridDrop: (a, g, cell) => actionsRef.current.gridDrop(a, g, cell),
      onFreeDrop: (a, f, x, y) => actionsRef.current.freeDrop(a, f, x, y),
      onResize: (id, p) => actionsRef.current.resize(id, p),
      label: (el) => TAG_LABEL[el.tagName.toLowerCase()] ?? el.tagName.toLowerCase(),
      editing: () => modeRef.current === "edit",
      onPick: (el) => select(el, "keep"),
      onText: (cmd, value) => actionsRef.current.text(cmd, value),
      fonts: () => FONTS.map((f) => f.family),
      palette: () => actionsRef.current.palette(),
      onExternalDrop: (p, t, img) => actionsRef.current.drop(p, t, img),
    });
    // Seção recém-inserida: rola até ela e seleciona
    if (pendingSel.current) {
      const el = byId(d, pendingSel.current);
      pendingSel.current = "";
      if (el) {
        el.scrollIntoView({ block: "start" });
        window.setTimeout(() => select(el), 50);
      }
    }
    wireFrame(d, {
      editing: () => modeRef.current === "edit",
      onSelect: (el, add) => (add ? toggleMulti(el) : select(el)),
      onInput: syncText,
      onCommit: (el) => {
        syncText(el);
        commit();
      },
    });
  };

  // ---------- Estilo ----------

  const applyOverrides = (next: Record<string, string>, live = false) => {
    const doc = srcRef.current;
    if (!doc) return;
    const fams = [...familiesOf(next, vars), ...inlineFamilies(doc)];
    setOverrides(next);
    for (const d of [doc, frameDoc()]) {
      if (!d) continue;
      writeOverrides(d, next);
      writeFontLink(d, fams);
    }
    chan.current?.post({ t: "vars", overrides: next, families: fams });
    if (!live) commit();
  };

  const setVar = (name: string, value: string) =>
    applyOverrides({ ...overrides, [name]: value }, true);

  const setFont = (v: CssVar, family: string) => {
    const next = { ...overrides };
    if (family === firstFamily(v.value)) delete next[v.name];
    else next[v.name] = fontStack(family, FONT_FALLBACK[fontKind(family)]);
    applyOverrides(next);
  };

  // ---------- Conteúdo ----------

  const afterStructural = () => {
    if (!srcRef.current) return;
    annotate(srcRef.current);
    commit();
    rerender();
    refreshPanels();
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

  const imageIntoSelected = async () => {
    if (!sel || !srcRef.current) return;
    const file = await pickFile("image/*");
    if (!file) return;
    const data = await imageToDataUrl(file, 800);
    const target = byId(srcRef.current, sel.id);
    if (!target) return;
    putImage(srcRef.current, target, data, "Logo");
    setSel(null);
    afterStructural();
    showToast("Imagem aplicada no lugar do texto.");
  };

  const editAttr = (name: "href" | "alt", value: string) => {
    if (!sel || !srcRef.current) return;
    for (const doc of [srcRef.current, frameDoc()]) {
      const el = doc ? byId(doc, sel.id) : null;
      (name === "href" ? el?.closest("a") : el)?.setAttribute(name, value);
    }
    setSel({ ...sel, [name]: value });
  };

  const removeSelected = () => {
    if (!sel || !srcRef.current) return;
    const ids = [sel.id, ...multiRef.current];
    const d = frameDoc();
    let locked = 0;
    for (const id of ids) {
      if (byId(srcRef.current, id)?.closest("[data-de-lock]")) {
        locked += 1;
        continue;
      }
      byId(srcRef.current, id)?.remove();
      if (d) byId(d, id)?.remove();
    }
    if (locked) showToast(locked === ids.length ? "Item travado: destrave na aba Camadas para apagar." : `${locked} item(ns) travado(s) ficaram.`);
    if (locked === ids.length) return;
    select(null);
    refreshPanels();
    commit();
  };

  const duplicateSelected = () => {
    if (!sel || !srcRef.current) return;
    const copies: HTMLElement[] = [];
    for (const id of [sel.id, ...multiRef.current]) {
      const el = byId(srcRef.current, id);
      if (!el) continue;
      const copy = el.cloneNode(true) as HTMLElement;
      [copy, ...Array.from(copy.querySelectorAll(`[${EDIT_ATTR}]`))].forEach((n) => n.removeAttribute(EDIT_ATTR));
      copy.removeAttribute("data-de-lock");
      el.after(copy);
      copies.push(copy);
    }
    if (!copies.length) return;
    annotate(srcRef.current);
    pendingSel.current = copies[0].getAttribute(EDIT_ATTR) ?? "";
    afterStructural();
    if (copies.length > 1) showToast(`${copies.length} itens duplicados`);
  };

  const moveSelected = (dir: -1 | 1) => {
    if (!sel || !srcRef.current) return;
    const el = byId(srcRef.current, sel.id);
    const sib = dir < 0 ? el?.previousElementSibling : el?.nextElementSibling;
    if (!el || !sib) return;
    if (dir < 0) sib.before(el);
    else sib.after(el);
    pendingSel.current = sel.id;
    commit();
    rerender();
  };

  const selectParent = () => {
    const d = frameDoc();
    if (!sel || !d) return;
    const parent = byId(d, sel.id)?.parentElement?.closest<HTMLElement>(
      `[${EDIT_ATTR}]`,
    );
    if (parent) select(parent);
  };

  const selectLogo = () => {
    const d = frameDoc();
    const el = d ? findLogo(d) : null;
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

  // ---------- Arrastar, redimensionar e organizar ----------

  /** Move um item para antes/depois de outro (fonte e prévia, sem recarregar). */
  const moveTo = (dragId: string, targetId: string, where: "before" | "after") => {
    const doc = srcRef.current;
    if (!doc || dragId === targetId) return;
    for (const d of [doc, frameDoc()]) {
      const a = d ? byId(d, dragId) : null;
      const t = d ? byId(d, targetId) : null;
      if (!a || !t || a.contains(t)) continue;
      if (where === "before") t.before(a);
      else t.after(a);
      leftFree(a);
    }
    commit();
    const el = frameDoc() ? byId(frameDoc()!, dragId) : null;
    if (el) select(el, "keep");
    overlayRef.current?.refresh();
  };

  /** Grava estilos de tamanho/posição no item (fonte e prévia). */
  const applyStyle = (id: string, props: StyleProps, more: string[] = []) => {
    const doc = srcRef.current;
    if (!doc) return;
    for (const d of [doc, frameDoc()]) {
      for (const x of [id, ...more]) {
        const el = d ? byId(d, x) : null;
        if (!el) continue;
        for (const [k, v] of Object.entries(props)) {
          if (v) el.style.setProperty(k, v);
          else el.style.removeProperty(k);
        }
        if (!el.getAttribute("style")?.trim()) el.removeAttribute("style");
      }
    }
    commit();
    const el = frameDoc() ? byId(frameDoc()!, id) : null;
    if (el && sel?.id === id) select(el, "keep");
    overlayRef.current?.refresh();
  };

  const setAlign = (align: "left" | "center" | "right") => {
    if (!sel) return;
    if (sel.textual) applyStyle(sel.id, { "text-align": align, "margin-left": null, "margin-right": null });
    else
      applyStyle(sel.id, {
        "margin-left": align === "left" ? "0" : "auto",
        "margin-right": align === "right" ? "0" : "auto",
        "text-align": null,
      });
  };

  // Cores do item: aparece na hora na prévia; grava (e entra no histórico) logo depois de parar
  const colorTimer = useRef<number | undefined>(undefined);
  const liveStyle = (prop: string, value: string) => {
    const el = sel && frameDoc() ? byId(frameDoc()!, sel.id) : null;
    el?.style.setProperty(prop, value);
  };
  const setItemStyle = (props: StyleProps) => {
    const doc = srcRef.current;
    if (!sel || !doc) return;
    for (const d of [doc, frameDoc()]) {
      const el = d ? byId(d, sel.id) : null;
      if (!el) continue;
      for (const [k, v] of Object.entries(props)) {
        if (v) el.style.setProperty(k, v);
        else el.style.removeProperty(k);
      }
      if (!el.getAttribute("style")?.trim()) el.removeAttribute("style");
    }
    const id = sel.id;
    window.clearTimeout(colorTimer.current);
    colorTimer.current = window.setTimeout(() => {
      commit();
      const el = frameDoc() ? byId(frameDoc()!, id) : null;
      if (el) select(el, "keep");
    }, 350);
  };

  /** Ações rápidas do cabeçalho do painel Item. */
  const quickAction = (a: "parent" | "section" | "dup" | "del") => {
    if (a === "parent") selectParent();
    else if (a === "section") selectSection();
    else if (a === "dup") duplicateSelected();
    else removeSelected();
  };

  const resetSize = () => sel && applyStyle(sel.id, Object.fromEntries(SIZE_PROPS.map((k) => [k, null])));

  const outlineAction = (id: string, action: "up" | "down" | "dup" | "del") => {
    const doc = srcRef.current;
    const el = doc ? byId(doc, id) : null;
    if (!doc || !el) return;
    if (action === "del") {
      el.remove();
      const f = frameDoc() ? byId(frameDoc()!, id) : null;
      f?.remove();
      if (sel && (sel.id === id || !byId(doc, sel.id))) select(null);
      commit();
      refreshPanels();
      return;
    }
    if (action === "dup") {
      const copy = el.cloneNode(true) as HTMLElement;
      [copy, ...Array.from(copy.querySelectorAll(`[${EDIT_ATTR}]`))].forEach((n) => n.removeAttribute(EDIT_ATTR));
      el.after(copy);
      annotate(doc);
      pendingSel.current = copy.getAttribute(EDIT_ATTR) ?? "";
      afterStructural();
      return;
    }
    const sib = action === "up" ? el.previousElementSibling : el.nextElementSibling;
    if (!sib || sib.tagName === "SCRIPT") return;
    moveTo(id, sib.getAttribute(EDIT_ATTR) ?? "", action === "up" ? "before" : "after");
  };

  const goToSection = (id: string) => {
    const el = frameDoc() ? byId(frameDoc()!, id) : null;
    if (!el) return;
    el.scrollIntoView({ block: "start", behavior: "smooth" });
    if (mode !== "edit") setMode("edit");
    select(el, "keep");
  };

  // ---------- Barra de texto, copiar/colar estilo ----------

  /** Comandos da barra de texto. Com um trecho marcado no texto em edição, age só nele. */
  const textCmd = (cmd: TextCmd, value?: string) => {
    const d = frameDoc();
    const doc = srcRef.current;
    const el = sel && d ? byId(d, sel.id) : null;
    if (!sel || !d || !doc || !el) return;
    const range = d.getSelection();
    const ranged = el.isContentEditable && range && !range.isCollapsed && el.contains(range.anchorNode);
    const cs = d.defaultView!.getComputedStyle(el);
    const finishInline = () => {
      syncText(el);
      commit();
    };
    if (ranged && (cmd === "bold" || cmd === "italic" || cmd === "underline")) {
      d.execCommand(cmd);
      return finishInline();
    }
    if (ranged && cmd === "color" && value) {
      d.execCommand("styleWithCSS", false, "true");
      d.execCommand("foreColor", false, value.startsWith("var(") ? d.defaultView!.getComputedStyle(d.documentElement).getPropertyValue(value.slice(4, -1)).trim() || value : value);
      return finishInline();
    }
    const more = multiRef.current;
    if (cmd === "bold") return applyStyle(sel.id, { "font-weight": parseInt(cs.fontWeight, 10) >= 600 ? "400" : "700" }, more);
    if (cmd === "italic") return applyStyle(sel.id, { "font-style": cs.fontStyle === "italic" ? "normal" : "italic" }, more);
    if (cmd === "underline") return applyStyle(sel.id, { "text-decoration-line": cs.textDecorationLine.includes("underline") ? "none" : "underline" }, more);
    if (cmd === "size+" || cmd === "size-") return applyStyle(sel.id, { "font-size": `${Math.max(8, Math.round(parseFloat(cs.fontSize)) + (cmd === "size+" ? 2 : -2))}px` }, more);
    if (cmd === "color" && value) return applyStyle(sel.id, { color: value }, more);
    if (cmd === "font" && value) {
      applyStyle(sel.id, { "font-family": fontStack(value, FONT_FALLBACK[fontKind(value)]) }, more);
      const fams = [...familiesOf(overrides, vars), ...inlineFamilies(doc)];
      writeFontLink(doc, fams);
      writeFontLink(d, fams);
      return commit();
    }
    if (cmd === "link") {
      const current = el.closest("a")?.getAttribute("href") ?? "";
      const url = window.prompt("Para onde o link leva? (https://…, #secao ou wa.me/…)", current || "https://")?.trim();
      if (url === undefined) return;
      if (/^\s*javascript:/i.test(url)) return showToast("Esse endereço não é permitido.");
      if (ranged && url) {
        d.execCommand("createLink", false, url);
        return finishInline();
      }
      const srcEl = byId(doc, sel.id);
      if (!srcEl) return;
      const a = srcEl.closest("a");
      if (a) {
        if (url) a.setAttribute("href", url);
        else a.replaceWith(...Array.from(a.childNodes));
      } else if (url) {
        const link = doc.createElement("a");
        link.setAttribute("href", url);
        if (/^https?:/i.test(url)) {
          link.setAttribute("target", "_blank");
          link.setAttribute("rel", "noopener");
        }
        link.append(...Array.from(srcEl.childNodes));
        srcEl.append(link);
      }
      pendingSel.current = sel.id;
      afterStructural();
    }
  };

  const copyStyle = () => {
    const d = frameDoc();
    const el = sel && d ? byId(d, sel.id) : null;
    if (!el) return;
    const clip: Record<string, string> = {};
    for (const k of STYLE_COPY) {
      const v = el.style.getPropertyValue(k);
      if (v) clip[k] = v;
    }
    // Texto: leva também a fonte, o tamanho e a cor que aparecem na tela
    if (hasOwnText(el)) {
      const cs = d!.defaultView!.getComputedStyle(el);
      clip["font-family"] ??= cs.fontFamily;
      clip["font-size"] ??= cs.fontSize;
      clip["font-weight"] ??= cs.fontWeight;
      clip.color ??= cs.color;
    }
    styleClip.current = clip;
    showToast("Estilo copiado. Selecione outro item e cole (Ctrl+Alt+V).");
  };

  const pasteStyle = () => {
    if (!sel) return;
    if (!styleClip.current) return showToast("Copie um estilo antes (Ctrl+Alt+C).");
    applyStyle(sel.id, styleClip.current, multiRef.current);
    showToast(multiRef.current.length ? `Estilo colado em ${multiRef.current.length + 1} itens` : "Estilo colado");
  };

  // ---------- Elementos e uploads ----------

  /** Põe um pedaço de HTML na página: onde soltou, depois do item selecionado ou numa seção nova. */
  const insertHtml = (html: string, target: DropTarget | null, name: string) => {
    const doc = srcRef.current;
    if (!doc) return;
    ensureBuilderKit(doc);
    const tpl = doc.createElement("template");
    tpl.innerHTML = html.trim();
    let nodes = Array.from(tpl.content.children) as HTMLElement[];
    if (!nodes.length) return;
    const wrapIfTop = (ref: Element) => {
      if (ref.parentElement !== doc.body) return;
      const w = doc.createElement("template");
      w.innerHTML = wrapInSection(nodes.map((n) => n.outerHTML).join(""));
      nodes = Array.from(w.content.children) as HTMLElement[];
    };
    const grid = target?.kind === "grid" ? byId(doc, target.grid) : null;
    const ref = target?.kind === "flow" ? byId(doc, target.id) : null;
    const selEl = sel ? byId(doc, sel.id) : null;
    const free = target?.kind === "free" ? byId(doc, target.free) : null;
    if (free && target?.kind === "free") {
      free.append(...nodes);
      const inline = ["A", "SPAN", "BUTTON"].includes(nodes[0].tagName);
      nodes[0].style.setProperty("left", `${target.x}%`);
      nodes[0].style.setProperty("top", `${target.y}px`);
      if (!inline) nodes[0].style.setProperty("width", nodes[0].tagName === "IMG" ? "30%" : "40%");
    } else if (grid && target?.kind === "grid") {
      grid.append(...nodes);
      nodes[0].style.setProperty("grid-column", `${target.cell.col} / span 1`);
      nodes[0].style.setProperty("grid-row", `${target.cell.row} / span 1`);
    } else if (ref && target?.kind === "flow") {
      wrapIfTop(ref);
      if (target.where === "before") ref.before(...nodes);
      else ref.after(...nodes);
    } else if (selEl && selEl.parentElement) {
      wrapIfTop(selEl);
      selEl.after(...nodes);
    } else return insertSection(wrapInSection(html), name);
    annotate(doc);
    pendingSel.current = nodes[0].getAttribute(EDIT_ATTR) ?? "";
    setSel(null);
    afterStructural();
    showToast(`${name} adicionado`);
  };

  /** Troca a foto de uma imagem (só ela) pela enviada. */
  const setImageSrc = (id: string, data: string) => {
    const doc = srcRef.current;
    if (!doc) return;
    for (const d of [doc, frameDoc()]) {
      const img = d ? byId(d, id) : null;
      if (img?.tagName === "IMG") {
        img.setAttribute("src", data);
        img.removeAttribute("srcset");
      }
    }
    refreshPanels();
    commit();
    const el = frameDoc() ? byId(frameDoc()!, id) : null;
    if (el) select(el, "keep");
    showToast("Imagem trocada");
  };

  /** Clique (target undefined) ou soltar (target) de um elemento/upload do painel. */
  const placeFromLibrary = (p: LibraryPayload, target?: DropTarget | null, onImg?: string | null) => {
    if (p.kind === "img") {
      if (onImg) return setImageSrc(onImg, p.data);
      if (target === undefined && sel?.tag === "img") return setImageSrc(sel.id, p.data);
      const alt = p.name.replace(/\.[a-z0-9]+$/i, "").replace(/[<>"&]/g, "");
      return insertHtml(`<img src="${p.data}" alt="${alt}" style="width:100%;height:auto;display:block;border-radius:12px">`, target ?? null, "Imagem");
    }
    const def = ELEMENTS.find((e) => e.id === p.id);
    if (!def) return;
    let answer: string | undefined;
    if (def.ask) {
      const r = window.prompt(def.ask.label, def.ask.fallback);
      if (r === null) return;
      answer = r.trim() || def.ask.fallback;
    }
    insertHtml(def.html(answer), target ?? null, def.name);
  };

  // ---------- Camadas: esconder, travar, renomear ----------

  const layerAction = (id: string, a: LayerAction) => {
    const doc = srcRef.current;
    const srcEl = doc ? byId(doc, id) : null;
    if (!doc || !srcEl) return;
    if (a === "rename") {
      const name = window.prompt("Nome da camada (só aparece para você):", srcEl.getAttribute("data-name") ?? "");
      if (name === null) return;
      for (const d of [doc, frameDoc()]) {
        const el = d ? byId(d, id) : null;
        if (name.trim()) el?.setAttribute("data-name", name.trim().slice(0, 40));
        else el?.removeAttribute("data-name");
      }
      return commit();
    }
    const on = a === "hide" ? !srcEl.hasAttribute("data-hide") : !srcEl.hasAttribute("data-de-lock");
    for (const d of [doc, frameDoc()]) {
      const el = d ? byId(d, id) : null;
      if (!el) continue;
      if (a === "hide") {
        if (on) {
          el.setAttribute("data-hide", "");
          el.style.setProperty("display", "none", "important");
        } else {
          el.removeAttribute("data-hide");
          el.style.removeProperty("display");
          if (!el.getAttribute("style")?.trim()) el.removeAttribute("style");
        }
      } else if (on) el.setAttribute("data-de-lock", "");
      else el.removeAttribute("data-de-lock");
    }
    commit();
    if (a === "hide" && on && sel && (sel.id === id || srcEl.querySelector(`[${EDIT_ATTR}="${sel.id}"]`))) select(null);
    else if (sel) {
      const el = frameDoc() ? byId(frameDoc()!, sel.id) : null;
      if (el) select(el, "keep");
    }
    showToast(a === "hide" ? (on ? "Escondido (fica fora do site até mostrar de novo)" : "Visível de novo") : on ? "Travado" : "Destravado");
  };

  // ---------- Tela livre (posição solta) ----------

  /** Saiu de uma tela livre: tira a posição solta. */
  const leftFree = (el: HTMLElement) => {
    if (el.parentElement?.hasAttribute("data-free")) return;
    for (const k of ["left", "top", "z-index"]) el.style.removeProperty(k);
    if (!el.getAttribute("style")?.trim()) el.removeAttribute("style");
  };

  /** Soltou um item (de fora) numa tela livre, no ponto exato. */
  const freeDrop = (dragId: string, freeId: string, x: number, y: number) => {
    const doc = srcRef.current;
    const fd = frameDoc();
    if (!doc) return;
    const live = fd ? byId(fd, dragId) : null;
    const canvas = fd ? byId(fd, freeId) : null;
    // Mantém a largura que o item tinha na tela (em % da tela livre)
    const wPct = live && canvas ? Math.min(100, Math.round((live.getBoundingClientRect().width / canvas.clientWidth) * 1000) / 10) : 40;
    for (const d of [doc, fd]) {
      const a = d ? byId(d, dragId) : null;
      const f = d ? byId(d, freeId) : null;
      if (!a || !f || a.contains(f)) continue;
      f.appendChild(a);
      for (const k of ["grid-column", "grid-row", "margin-left", "margin-right"]) a.style.removeProperty(k);
      a.style.setProperty("left", `${x}%`);
      a.style.setProperty("top", `${y}px`);
      a.style.setProperty("width", `${wPct}%`);
    }
    commit();
    const el = fd ? byId(fd, dragId) : null;
    if (el) select(el, "keep");
    overlayRef.current?.refresh();
  };

  /** Transforma o bloco numa tela livre mantendo cada item onde já estava. */
  const makeFree = () => {
    const doc = srcRef.current;
    const fd = frameDoc();
    const live = sel && fd ? byId(fd, sel.id) : null;
    const el = sel && doc ? byId(doc, sel.id) : null;
    if (!doc || !el || !live) return;
    ensureBuilderKit(doc);
    const lr = live.getBoundingClientRect();
    const cw = live.clientWidth || lr.width;
    const kids = (Array.from(live.children) as HTMLElement[]).filter((c) => c.hasAttribute(EDIT_ATTR) && c.getBoundingClientRect().width > 0);
    for (const c of kids) {
      const r = c.getBoundingClientRect();
      const src = byId(doc, c.getAttribute(EDIT_ATTR)!);
      if (!src) continue;
      for (const k of ["grid-column", "grid-row", "margin-left", "margin-right"]) src.style.removeProperty(k);
      src.style.setProperty("left", `${Math.round(((r.left - lr.left - live.clientLeft) / cw) * 1000) / 10}%`);
      src.style.setProperty("top", `${Math.round(r.top - lr.top - live.clientTop)}px`);
      src.style.setProperty("width", `${Math.min(100, Math.round((r.width / cw) * 1000) / 10)}%`);
    }
    if (el.hasAttribute("data-grid")) {
      el.removeAttribute("data-grid");
      for (const k of ["--cols", "--row-h", "--gap"]) el.style.removeProperty(k);
    }
    el.setAttribute("data-free", "");
    el.style.setProperty("min-height", `${Math.max(240, Math.round(lr.height))}px`);
    annotate(doc);
    pendingSel.current = sel!.id;
    afterStructural();
    showToast("Mover livre ligado: arraste os itens para qualquer ponto.");
  };

  const removeFree = () => {
    const doc = srcRef.current;
    const el = sel && doc ? byId(doc, sel.id) : null;
    if (!el) return;
    el.removeAttribute("data-free");
    el.style.removeProperty("min-height");
    for (const c of Array.from(el.children) as HTMLElement[]) {
      for (const k of ["left", "top", "width", "z-index"]) c.style.removeProperty(k);
      if (!c.getAttribute("style")?.trim()) c.removeAttribute("style");
    }
    if (!el.getAttribute("style")?.trim()) el.removeAttribute("style");
    pendingSel.current = sel!.id;
    afterStructural();
  };

  const setFreePos = (x: number | null, y: number | null) => {
    if (!sel?.inFree) return;
    applyStyle(sel.id, { ...(x !== null && Number.isFinite(x) ? { left: `${x}%` } : {}), ...(y !== null && Number.isFinite(y) ? { top: `${Math.max(0, y)}px` } : {}) });
  };

  const centerFree = () => {
    const fd = frameDoc();
    const el = sel && fd ? byId(fd, sel.id) : null;
    const canvas = el?.parentElement;
    if (!sel || !el || !canvas) return;
    applyStyle(sel.id, { left: `${Math.round(((canvas.clientWidth - el.offsetWidth) / 2 / canvas.clientWidth) * 1000) / 10}%` });
  };

  const freeLayer = (dir: 1 | -1) => {
    const fd = frameDoc();
    const el = sel && fd ? byId(fd, sel.id) : null;
    const canvas = el?.parentElement;
    if (!sel || !el || !canvas) return;
    const zs = (Array.from(canvas.children) as HTMLElement[]).filter((c) => c !== el).map((c) => parseInt(c.style.zIndex, 10) || 0);
    const z = dir > 0 ? Math.max(0, ...zs) + 1 : Math.min(0, ...zs) - 1;
    applyStyle(sel.id, { "z-index": String(z) });
  };

  // ---------- Grade livre ----------

  /** Soltou um item numa célula de grade: entra na grade (se veio de fora) e fica na célula. */
  const gridDrop = (dragId: string, gridId: string, cell: GridCell) => {
    const doc = srcRef.current;
    if (!doc) return;
    for (const d of [doc, frameDoc()]) {
      const a = d ? byId(d, dragId) : null;
      const g = d ? byId(d, gridId) : null;
      if (!a || !g || a.contains(g)) continue;
      if (a.parentElement !== g) g.appendChild(a);
      leftFree(a);
      a.style.setProperty("grid-column", `${cell.col} / span ${cell.colSpan}`);
      a.style.setProperty("grid-row", `${cell.row} / span ${cell.rowSpan}`);
    }
    commit();
    const el = frameDoc() ? byId(frameDoc()!, dragId) : null;
    if (el) select(el, "keep");
    overlayRef.current?.refresh();
  };

  /** Transforma o bloco selecionado numa grade (colunas iguais, linhas automáticas). */
  const makeGrid = () => {
    const doc = srcRef.current;
    const el = sel && doc ? byId(doc, sel.id) : null;
    if (!doc || !el) return;
    ensureBuilderKit(doc);
    const cols = Math.min(4, Math.max(2, el.children.length || 3));
    el.setAttribute("data-grid", "");
    el.style.setProperty("--cols", String(cols));
    el.style.setProperty("--row-h", "100px");
    el.style.setProperty("--gap", "24px");
    annotate(doc);
    pendingSel.current = sel!.id;
    afterStructural();
    showToast(`Grade de ${cols} colunas criada. Arraste os itens para as células.`);
  };

  const removeGrid = () => {
    const doc = srcRef.current;
    const el = sel && doc ? byId(doc, sel.id) : null;
    if (!el) return;
    el.removeAttribute("data-grid");
    for (const k of ["--cols", "--row-h", "--gap"]) el.style.removeProperty(k);
    for (const c of Array.from(el.children) as HTMLElement[]) {
      c.style.removeProperty("grid-column");
      c.style.removeProperty("grid-row");
      if (!c.getAttribute("style")?.trim()) c.removeAttribute("style");
    }
    if (!el.getAttribute("style")?.trim()) el.removeAttribute("style");
    pendingSel.current = sel!.id;
    afterStructural();
  };

  const setGridVar = (name: "--cols" | "--row-h" | "--gap", value: number) => {
    if (!sel?.grid) return;
    applyStyle(sel.id, { [name]: name === "--cols" ? String(value) : `${value}px` });
  };

  const setPlacement = (p: GridCell | null) => {
    if (!sel) return;
    applyStyle(sel.id, p ? { "grid-column": `${p.col} / span ${p.colSpan}`, "grid-row": `${p.row} / span ${p.rowSpan}` } : { "grid-column": null, "grid-row": null });
  };

  // ---------- Construtor: blocos, animação, ícones ----------

  /** Seção de topo (filha direta do <body>) que contém o elemento. */
  const topOf = (doc: Document, id: string) => {
    let el: Element | null = byId(doc, id);
    while (el && el.parentElement && el.parentElement !== doc.body) el = el.parentElement;
    return el && el.parentElement === doc.body ? (el as HTMLElement) : null;
  };

  const insertSection = (html: string, name: string) => {
    const doc = srcRef.current;
    if (!doc) return;
    ensureBuilderKit(doc);
    const tpl = doc.createElement("template");
    tpl.innerHTML = html.trim();
    const nodes = Array.from(tpl.content.children);
    if (!nodes.length) return;
    const after = sel ? topOf(doc, sel.id) : null;
    const footer = Array.from(doc.body.children).reverse().find((c) => c.tagName === "FOOTER" || c.classList.contains("b-footer"));
    const script = doc.body.querySelector(":scope > script");
    if (after) after.after(...nodes);
    else if (footer && !/^(footer|rodapé)/i.test(name)) footer.before(...nodes);
    else if (script) script.before(...nodes);
    else doc.body.append(...nodes);
    annotate(doc);
    pendingSel.current = nodes[0].getAttribute(EDIT_ATTR) ?? "";
    setSel(null);
    afterStructural();
    showToast(`${name} adicionada`);
  };

  /** Animação, atraso ou efeito no item selecionado (fonte e prévia). */
  const setMotionAttr = (name: "data-anim" | "data-delay" | "data-hover", value: string) => {
    const doc = srcRef.current;
    if (!sel || !doc) return;
    const needsKit = !doc.getElementById("b-kit") || !doc.getElementById("b-runtime");
    for (const d of [doc, frameDoc()]) {
      const el = d ? byId(d, sel.id) : null;
      if (!el) continue;
      if (value) el.setAttribute(name, value);
      else el.removeAttribute(name);
      if (name === "data-delay") el.style.setProperty("--d", `${Number(value) || 0}ms`);
    }
    setSel({ ...sel, [name === "data-anim" ? "anim" : name === "data-delay" ? "delay" : "hover"]: value });
    if (needsKit) {
      // Modelo sem o kit do construtor: injeta estilo e script e recarrega a prévia
      ensureBuilderKit(doc);
      annotate(doc);
      pendingSel.current = sel.id;
      commit();
      rerender();
      return;
    }
    commit();
    if (name === "data-anim") replayAnim();
  };

  const replayAnim = () => {
    const d = frameDoc();
    const el = sel && d ? byId(d, sel.id) : null;
    if (!el) return;
    el.classList.remove("b-in");
    void el.offsetWidth;
    window.setTimeout(() => el.classList.add("b-in"), 60);
  };

  const replaceIcon = (name: string) => {
    const doc = srcRef.current;
    if (!sel || !doc) return;
    const el = byId(doc, sel.id);
    if (!el || el.tagName.toLowerCase() !== "svg") return;
    const tpl = doc.createElement("template");
    tpl.innerHTML = iconSvg(name);
    const svg = tpl.content.firstElementChild;
    if (!svg) return;
    const cls = el.getAttribute("class");
    if (cls) svg.setAttribute("class", cls);
    el.replaceWith(svg);
    annotate(doc);
    pendingSel.current = svg.getAttribute(EDIT_ATTR) ?? "";
    afterStructural();
  };

  const selectSection = () => {
    const d = frameDoc();
    const el = sel && d ? topOf(d, sel.id) : null;
    if (el) select(el);
  };

  const saveSectionAsBlock = async () => {
    const doc = srcRef.current;
    const el = sel && doc ? topOf(doc, sel.id) : null;
    if (!el) return;
    const name = window.prompt("Nome do bloco:", el.querySelector("h1,h2,h3")?.textContent?.trim().slice(0, 40) || "Meu bloco")?.trim();
    if (!name) return;
    const clone = el.cloneNode(true) as HTMLElement;
    [clone, ...Array.from(clone.querySelectorAll(`[${EDIT_ATTR}]`))].forEach((n) => n.removeAttribute(EDIT_ATTR));
    await saveBlock({ id: newDraftId(), name, html: clone.outerHTML, createdAt: new Date().toISOString() });
    setBlocksVersion((v) => v + 1);
    showToast(`"${name}" salvo em Meus blocos`);
  };

  // ---------- Marca ----------

  // Kits carregam na primeira vez que a aba Aparência abre
  useEffect(() => {
    if (tab !== "aparencia" || kits !== null) return;
    let alive = true;
    orcamentosApi
      .siteKits()
      .then((r) => alive && setKits(r.kits ?? []))
      .catch((e) => {
        if (!alive) return;
        setKits([]);
        showToast(e instanceof Error ? e.message : "Falha ao carregar os kits");
      });
    return () => {
      alive = false;
    };
  }, [tab, kits, showToast]);

  const kit = kits?.find((k) => k.id === kitId) ?? null;

  const applyKit = () => {
    const doc = srcRef.current;
    if (!doc || !kit) return;
    const done: string[] = [];
    if (parts.colors || parts.fonts) {
      const { overrides: o } = kitOverrides(
        doc,
        vars,
        kit.colors,
        parts.fonts ? kit.fonts : undefined,
      );
      const next = { ...overrides };
      for (const [k, v] of Object.entries(o)) {
        const isFont = vars.some((x) => x.name === k && x.kind === "font");
        if (isFont ? parts.fonts : parts.colors) next[k] = v;
      }
      writeOverrides(doc, next);
      writeFontLink(doc, [...familiesOf(next, vars), ...inlineFamilies(doc)]);
      done.push(
        parts.colors && parts.fonts
          ? "cores e fontes"
          : parts.colors
            ? "cores"
            : "fontes",
      );
    }
    if (parts.business && kit.business) {
      const orig = templateBusinessName(doc);
      let changed = orig && orig !== kit.business ? replaceEverywhere(doc, orig, kit.business) : 0;
      // Logo em texto quebrado em partes ("Navalha <i>&</i> Cia"): vira o nome do negócio
      const brand = findLogo(doc);
      const norm = (t: string) => t.replace(/\s+/g, " ").trim();
      if (brand && !brand.querySelector("img,svg") && orig && norm(brand.textContent ?? "") === norm(orig)) {
        brand.textContent = kit.business;
        changed += 1;
      }
      if (changed) done.push("nome");
    }
    if (parts.whatsapp && kit.whatsapp) {
      const to = waDigits(kit.whatsapp);
      if (
        to.length >= 12 &&
        replaceEverywhere(doc, whats || SAMPLE_WHATSAPP, to)
      )
        done.push("WhatsApp");
    }
    if (parts.logo && kit.logo) {
      const el = findLogo(doc);
      if (el) {
        putImage(doc, el, kit.logo, kit.business || kit.name);
        done.push("logo");
      }
    }
    afterStructural();
    showToast(
      done.length
        ? `Kit aplicado: ${done.join(", ")}.`
        : "Nada para aplicar com as opções marcadas.",
    );
  };

  const kitFromThisSite = () => {
    const doc = srcRef.current;
    if (!doc || !draft) return;
    const { colors, fonts } = kitFromDoc(doc, vars);
    const logoImg =
      findLogo(doc)?.querySelector("img")?.getAttribute("src") ?? "";
    setKitSheet({
      ...emptyKit(),
      name: draft.name.replace(/\s*\(cópia\)$/, ""),
      colors,
      fonts,
      logo: logoImg.startsWith("data:") ? logoImg : "",
      business: templateBusinessName(doc),
      whatsapp: whats,
      source: `site: ${draft.name}`,
    });
  };

  // ---------- Histórico e exportação ----------

  const undo = (dir: -1 | 1) => {
    const h = history.current;
    const at = h.at + dir;
    if (at < 0 || at >= h.list.length) return;
    h.at = at;
    syncHist();
    srcRef.current = parseHtml(h.list[at]);
    setSel(null);
    refreshPanels();
    rerender();
    chan.current?.post({ t: "doc", html: h.list[at] });
    commit(false);
  };

  useEffect(() => {
    if (!draft) return;
    const t = window.setTimeout(
      () => void saveDraft({ ...draft, updatedAt: new Date().toISOString() }),
      500,
    );
    return () => window.clearTimeout(t);
  }, [draft?.name]); // eslint-disable-line react-hooks/exhaustive-deps

  const doExport = async (open: boolean) => {
    if (!srcRef.current || !draft) return;
    setBusy(true);
    try {
      const html = await exportHtml(srcRef.current);
      const url = URL.createObjectURL(
        new Blob([html], { type: "text/html;charset=utf-8" }),
      );
      if (open) window.open(url, "_blank", "noopener");
      else {
        const a = document.createElement("a");
        a.href = url;
        a.download = `${slugify(draft.name)}.html`;
        a.click();
        showToast(
          `Baixado (${Math.round(html.length / 1024)} KB). Abre em qualquer navegador ou hospedagem.`,
        );
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.key.toLowerCase() !== "z") return;
      if (
        (e.target as HTMLElement).closest(
          "input,textarea,[contenteditable=true]",
        )
      )
        return;
      e.preventDefault();
      undo(e.shiftKey ? 1 : -1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  // Ações da barra flutuante e das alças (sempre com o estado atual)
  useEffect(() => {
    actionsRef.current = {
      act: (a) => {
        if (a === "undo" || a === "redo") return undo(a === "undo" ? -1 : 1);
        if (a === "esc") return select(null);
        if (!sel) return;
        if (a === "up") moveSelected(-1);
        else if (a === "down") moveSelected(1);
        else if (a === "dup") duplicateSelected();
        else if (a === "del") removeSelected();
        else if (a === "parent") selectParent();
        else if (a === "more") setTab("item");
        else if (a === "copystyle") copyStyle();
        else if (a === "pastestyle") pasteStyle();
        else if (a === "wide" && sel.inGrid) {
          // ↔: ocupa a linha inteira da grade; de novo, volta a 1 casa
          const full = sel.inGrid.colSpan >= sel.parentCols;
          setPlacement({ ...sel.inGrid, col: full ? sel.inGrid.col : 1, colSpan: full ? 1 : sel.parentCols });
        }
      },
      move: moveTo,
      resize: (id, p) => applyStyle(id, p),
      gridDrop,
      freeDrop,
      text: textCmd,
      drop: (raw, t, img) => {
        try {
          placeFromLibrary(JSON.parse(raw) as LibraryPayload, t, img);
        } catch {
          /* não era nosso */
        }
      },
      palette: () => uniquePalette(vars.filter((v) => v.kind === "color").map((v) => ({ label: prettyVar(v.name), value: `var(${v.name})`, raw: overrides[v.name] ?? v.value }))),
    };
  });

  const colors = useMemo(() => vars.filter((v) => v.kind === "color"), [vars]);
  const fonts = useMemo(() => vars.filter((v) => v.kind === "font"), [vars]);

  if (!draft)
    return (
      <div
        className="h-[70vh] animate-pulse rounded-2xl bg-sunken/60"
        aria-hidden
      />
    );

  const frameH = standalone ? "h-[70vh] lg:h-[calc(100dvh-5.25rem)]" : "h-[68vh] xl:h-[calc(100dvh-10.5rem)]";
  const panel = PANELS.find((p) => p.id === tab)!;
  const sectionTitle = (t: string) => <p className="text-[11px] font-semibold tracking-wide text-faint uppercase">{t}</p>;

  return (
    <section className="grid grid-cols-1 gap-3" aria-label={`Editor: ${draft.name}`}>
      {/* Barra de ferramentas: arquivo | modo e tela | histórico, visualizar e baixar */}
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 rounded-2xl border border-line bg-surface px-2 py-1.5">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <button type="button" className={`${btnSm} shrink-0`} onClick={onClose} title={standalone ? "Fechar esta aba" : "Voltar para os modelos"}>
            {standalone ? "✕ Fechar" : "← Modelos"}
          </button>
          <input
            className={`${inputClass} !min-h-9 min-w-0 flex-1 !py-1.5 font-medium sm:max-w-60`}
            value={draft.name}
            onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            aria-label="Nome do site"
            title="Nome do site (só para você)"
          />
          <span className="hidden shrink-0 text-xs text-faint xl:inline" title={linked ? "Uma prévia em outra janela está conectada" : undefined}>
            {saved ? `✓ Salvo ${saved}` : "Salva sozinho"}
            {linked ? " · 2ª tela" : ""}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className={tabList} role="group" aria-label="Modo">
            <button type="button" className={tabItem(mode === "edit")} aria-pressed={mode === "edit"} onClick={() => setMode("edit")} title="Selecionar, arrastar e redimensionar">
              ✎ Editar
            </button>
            <button type="button" className={tabItem(mode === "browse")} aria-pressed={mode === "browse"} onClick={() => setMode("browse")} title="Usar a página como o cliente">
              ▶ Testar
            </button>
          </div>
          <div className={`${tabList} hidden sm:flex`} role="group" aria-label="Tamanho da tela">
            {(
              [
                ["desktop", "Computador", "M3 5h18v11H3zM8 20h8M12 16v4"],
                ["tablet", "Tablet", "M6 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2"],
                ["mobile", "Celular", "M8 2h8a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1zM11 19h2"],
              ] as const
            ).map(([dv, label, d]) => (
              <button key={dv} type="button" className={`${tabItem(device === dv)} !px-2.5`} aria-pressed={device === dv} title={label} aria-label={label} onClick={() => setDevice(dv)}>
                <Icon d={d} className="size-4" />
              </button>
            ))}
          </div>
          <span className="relative">
            <button type="button" className={`${btnSm} !px-2.5`} aria-haspopup="menu" aria-expanded={helpOpen} onClick={() => setHelpOpen((v) => !v)} title="Como usar" aria-label="Como usar">
              ?
            </button>
            {helpOpen ? (
              <div role="dialog" aria-label="Como usar" className="adm-pop absolute top-[calc(100%+0.5rem)] right-0 z-50 w-72 rounded-2xl border border-line bg-surface p-4 text-sm text-muted shadow-float">
                <p className="mb-2 font-semibold text-ink">Como usar</p>
                <ul className="grid gap-1.5">
                  <li><b className="text-ink">Clique</b> seleciona; <b className="text-ink">clique de novo</b> no texto para escrever.</li>
                  <li><b className="text-ink">Aperte e arraste</b> qualquer item para mover (sem selecionar, move o bloco inteiro); a linha azul mostra onde ele cai.</li>
                  <li><b className="text-ink">Bordas</b> redimensionam; o canto do texto muda a letra.</li>
                  <li><b className="text-ink">Mover livre</b>: selecione um bloco → Item → Mover livre (ou Seções → Tela livre) e arraste cada item para qualquer ponto, com guias de encaixe. Setas empurram 1px.</li>
                  <li><b className="text-ink">Grade</b>: selecione um bloco → Item → Transformar em grade.</li>
                  <li><b className="text-ink">Shift+clique</b> junta mais itens (apagar, duplicar e colar estilo em todos).</li>
                  <li><b className="text-ink">Elementos e Uploads</b>: arraste direto para a página.</li>
                  <li>Ao esticar, a borda <b className="text-ink">encaixa</b> em ¼, ⅓, ½, ⅔, ¾ e inteira.</li>
                  <li>Delete apaga · Ctrl+D duplica · Ctrl+Z desfaz · Ctrl+Alt+C/V copia e cola estilo · Esc solta.</li>
                </ul>
                <button type="button" className={`${btnSm} mt-3`} onClick={() => setHelpOpen(false)}>
                  Entendi
                </button>
              </div>
            ) : null}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1.5">
          <button type="button" className={`${btnSm} !px-2`} disabled={!hist.undo} onClick={() => undo(-1)} title="Desfazer (Ctrl+Z)" aria-label="Desfazer">
            <Icon d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" className="size-4" />
          </button>
          <button type="button" className={`${btnSm} !px-2`} disabled={!hist.redo} onClick={() => undo(1)} title="Refazer (Ctrl+Shift+Z)" aria-label="Refazer">
            <Icon d="m15 14 5-5-5-5M20 9H9.5a5.5 5.5 0 0 0 0 11H13" className="size-4" />
          </button>
          <span className="relative">
            <button type="button" className={btnSm} aria-haspopup="menu" aria-expanded={viewMenu} onClick={() => setViewMenu((v) => !v)}>
              <Icon d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6" className="size-4" />
              <span className="hidden md:inline">Visualizar</span> ▾
            </button>
            {viewMenu ? (
              <QuickMenu
                onClose={() => setViewMenu(false)}
                items={[
                  { label: "Ver como o cliente", hint: "aba", icon: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z", run: () => void doExport(true) },
                  {
                    label: "Prévia em outra janela",
                    hint: "2º monitor",
                    icon: "M3 5h18v12H3zM8 21h8M12 17v4",
                    run: () => window.open(previewUrl(id), `site-preview-${id}`, "popup,width=1366,height=900"),
                  },
                  ...(!standalone ? [{ label: "Editor em aba própria", hint: "tela cheia", icon: "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5", run: () => window.open(editorUrl(id), "_blank", "noopener") }] : []),
                ]}
              />
            ) : null}
          </span>
          <button type="button" className={btnPrimary} disabled={busy} onClick={() => void doExport(false)} title="Baixa um .html com tudo dentro, pronto para mandar ao cliente">
            <Icon d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" className="size-4" />
            <span className="hidden sm:inline">{busy ? "Gerando…" : "Baixar .html"}</span>
          </button>
        </div>
      </div>

      <div className={`grid grid-cols-1 gap-3 ${standalone ? "lg:grid-cols-[minmax(0,1fr)_360px]" : "xl:grid-cols-[minmax(0,1fr)_380px]"}`}>
        {/* Prévia */}
        <div className="min-w-0">
          <div className={`overflow-hidden rounded-2xl border border-line bg-sunken/50 ${device === "desktop" ? "" : "p-3"}`}>
            <iframe
              ref={frameRef}
              title="Prévia do site"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
              srcDoc={srcdoc}
              onLoad={onFrameLoad}
              className={`mx-auto block bg-white transition-[width] duration-300 ${device === "desktop" ? "" : "rounded-xl border border-line shadow-float"} ${frameH}`}
              style={{ width: DEVICE_W[device], maxWidth: "100%" }}
            />
          </div>
        </div>

        {/* Painel: coluna de abas + conteúdo */}
        <aside className={`${cardClass} !p-0 grid min-w-0 grid-cols-1 self-start overflow-hidden ${standalone ? "lg:sticky lg:top-3 lg:grid-cols-[72px_minmax(0,1fr)]" : "xl:sticky xl:top-3 xl:grid-cols-[72px_minmax(0,1fr)]"}`}>
          <nav aria-label="Painéis do editor" className={`grid grid-cols-4 gap-1 border-b sm:grid-cols-7 border-line bg-sunken/40 p-1.5 ${standalone ? "lg:flex lg:flex-col lg:border-r lg:border-b-0" : "xl:flex xl:flex-col xl:border-r xl:border-b-0"}`}>
            {PANELS.map((p) => (
              <button
                key={p.id}
                type="button"
                aria-current={tab === p.id ? "page" : undefined}
                onClick={() => setTab(p.id)}
                title={p.hint}
                className={`relative grid min-w-0 justify-items-center gap-1 rounded-xl px-1 py-2 text-[11px] font-medium transition-colors ${
                  tab === p.id ? "bg-surface text-ink shadow-[0_1px_3px_rgb(0_0_0/0.08)]" : "text-muted hover:bg-surface/60 hover:text-ink"
                }`}
              >
                <Icon d={p.icon} className="size-5" />
                {p.label}
                {p.id === "item" && sel ? <span className="absolute top-1.5 right-2 size-2 rounded-full bg-accent" aria-label="há um item selecionado" /> : null}
              </button>
            ))}
          </nav>

          <div className={`min-w-0 overflow-x-hidden p-4 ${standalone ? "lg:max-h-[calc(100dvh-5.25rem)] lg:overflow-y-auto" : "xl:max-h-[calc(100dvh-10.5rem)] xl:overflow-y-auto"}`}>
            <header className="mb-4">
              <h2 className="text-base font-semibold">{panel.label}</h2>
              <p className="mt-0.5 text-xs text-muted">{panel.hint}</p>
            </header>

            {tab === "adicionar" ? <BlocksPanel onInsert={insertSection} hasSelection={Boolean(sel)} showToast={showToast} version={blocksVersion} /> : null}
            {tab === "elementos" ? <ElementsPanel onUse={(p) => placeFromLibrary(p)} /> : null}
            {tab === "uploads" ? <UploadsPanel onUse={(p) => placeFromLibrary(p)} imageSelected={sel?.tag === "img"} showToast={showToast} /> : null}

            {tab === "estrutura" ? (
              <StructurePanel
                items={outline}
                activeId={sel?.topId ?? null}
                onSelect={goToSection}
                onMove={moveTo}
                onAction={outlineAction}
                onLayer={layerAction}
                selectedId={sel?.id ?? null}
              />
            ) : null}

            {tab === "item" ? (
              sel ? (
                <div className="grid grid-cols-1">
                  {/* Cabeçalho: o que está selecionado + ações rápidas, numa linha */}
                  <div className="mb-1 flex items-center gap-1.5 border-b border-line pb-3">
                    <span className="min-w-0 flex-1 truncate rounded-lg bg-accent/10 px-2.5 py-1.5 text-sm font-semibold text-accent-text" title={TAG_LABEL[sel.tag] ?? sel.tag}>
                      {TAG_LABEL[sel.tag] ?? `<${sel.tag}>`}
                      {multiN ? <span className="ml-1 font-normal text-muted"> + {multiN}</span> : null}
                    </span>
                    {(
                      [
                        ["M12 19V5M5 12l7-7 7 7", "Selecionar o bloco de fora", "parent"],
                        ["M3 5h18v14H3zM3 10h18", "Selecionar a seção inteira", "section"],
                        ["M8 8h12v12H8zM4 16V4h12", "Duplicar (Ctrl+D)", "dup"],
                        ["M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3", "Apagar (Delete)", "del"],
                      ] as const
                    ).map(([d, label, action], k) => (
                      <button
                        key={label}
                        type="button"
                        onClick={() => quickAction(action)}
                        title={label}
                        aria-label={label}
                        className={`grid size-8 shrink-0 place-items-center rounded-lg border border-line transition-colors hover:bg-sunken ${k === 3 ? "text-danger hover:border-danger/40" : "text-muted hover:text-ink"}`}
                      >
                        <Icon d={d} className="size-4" />
                      </button>
                    ))}
                  </div>

                  {sel.text || sel.tag === "img" || sel.href || sel.tag === "a" || sel.logoLike || sel.isSvg ? (
                    <Fold id="conteudo" title="Conteúdo" icon="M4 6h16M4 12h16M4 18h10" summary={sel.isSvg ? "Ícone" : sel.tag === "img" ? "Imagem" : sel.href ? "Link" : "Texto"} defaultOpen>
                      {sel.isSvg ? <IconPicker onIcon={replaceIcon} /> : null}
                      {sel.text ? <p className="text-xs text-muted">Clique de novo no texto (ou duplo clique) e escreva por cima. Esc termina.</p> : null}
                      {sel.tag === "img" ? (
                        <>
                          <img src={assetUrl(sel.src)} alt="" className="max-h-32 w-full rounded-xl border border-line object-cover" />
                          <button type="button" className={btnPrimary} onClick={() => void swapImage(sel.src)}>
                            Trocar imagem
                          </button>
                          <label className="grid grid-cols-1 gap-1">
                            <span className="text-xs text-muted">Descrição (acessibilidade e Google)</span>
                            <input className={inputClass} value={sel.alt} onChange={(e) => editAttr("alt", e.target.value)} onBlur={() => commit()} />
                          </label>
                        </>
                      ) : null}
                      {sel.href || sel.tag === "a" ? (
                        <label className="grid grid-cols-1 gap-1">
                          <span className="text-xs text-muted">Para onde o link leva</span>
                          <input className={inputClass} value={sel.href} onChange={(e) => editAttr("href", e.target.value)} onBlur={() => commit()} placeholder="https://… ou #secao" />
                        </label>
                      ) : null}
                      {sel.logoLike ? (
                        <button type="button" className={`${btnSm} justify-self-start`} onClick={() => void imageIntoSelected()}>
                          <Icon d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5" className="size-4" />
                          Trocar por imagem (logo)
                        </button>
                      ) : null}
                    </Fold>
                  ) : null}

                  <Fold
                    id="cores"
                    title="Cores"
                    icon="M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-.9-.6-1.2-.6-2 0-.9.7-1.5 1.6-1.5H17a4 4 0 0 0 4-4c0-4.8-4-9-9-9z"
                    summary={sel.colors.color || sel.colors.background || sel.colors.border ? "Personalizadas" : "Do modelo"}
                    defaultOpen
                  >
                    <ItemColors
                      key={sel.id}
                      values={sel.colors}
                      isImage={sel.tag === "img"}
                      palette={colors.map((v) => ({ name: v.name, label: prettyVar(v.name), value: overrides[v.name] ?? v.value }))}
                      onLive={liveStyle}
                      onSet={setItemStyle}
                    />
                  </Fold>

                  <Fold id="tamanho" title="Tamanho e alinhamento" icon="M4 9V4h5M20 15v5h-5M4 4l6 6M20 20l-6-6" summary={`${sel.width || "Largura automática"}${sel.textual ? ` · letra ${sel.fontSize}px` : ""}`} defaultOpen>
                    <div className="grid grid-cols-1 gap-1">
                      <span className="flex justify-between text-xs text-muted">
                        Largura <b className="font-medium tabular-nums text-ink">{sel.width || "automática"}</b>
                      </span>
                      <input
                        type="range"
                        min={10}
                        max={100}
                        step={1}
                        value={parseInt(sel.width, 10) || 100}
                        onChange={(e) => {
                          const v = `${e.target.value}%`;
                          setSel({ ...sel, width: v });
                          const el = frameDoc() ? byId(frameDoc()!, sel.id) : null;
                          el?.style.setProperty("width", v);
                          overlayRef.current?.refresh();
                        }}
                        onPointerUp={(e) => applyStyle(sel.id, { width: `${(e.target as HTMLInputElement).value}%`, "max-width": "100%" })}
                        onKeyUp={(e) => applyStyle(sel.id, { width: `${(e.target as HTMLInputElement).value}%`, "max-width": "100%" })}
                        className="w-full accent-emerald-700"
                        aria-label="Largura em porcentagem"
                      />
                    </div>
                    {sel.textual ? (
                      <div className="grid grid-cols-1 gap-1">
                        <span className="flex justify-between text-xs text-muted">
                          Tamanho da letra <b className="font-medium tabular-nums text-ink">{sel.fontSize}px</b>
                        </span>
                        <input
                          type="range"
                          min={10}
                          max={140}
                          value={sel.fontSize}
                          onChange={(e) => {
                            const v = Number(e.target.value);
                            setSel({ ...sel, fontSize: v });
                            const el = frameDoc() ? byId(frameDoc()!, sel.id) : null;
                            el?.style.setProperty("font-size", `${v}px`);
                            overlayRef.current?.refresh();
                          }}
                          onPointerUp={(e) => applyStyle(sel.id, { "font-size": `${(e.target as HTMLInputElement).value}px` })}
                          onKeyUp={(e) => applyStyle(sel.id, { "font-size": `${(e.target as HTMLInputElement).value}px` })}
                          className="w-full accent-emerald-700"
                          aria-label="Tamanho da letra"
                        />
                      </div>
                    ) : null}
                    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2">
                      <span className="text-xs text-muted">Alinhar</span>
                      <span className={`${tabList} justify-self-start`} role="group" aria-label="Alinhamento">
                        {(
                          [
                            ["left", "Esquerda", "M4 6h16M4 12h10M4 18h13"],
                            ["center", "Centro", "M4 6h16M7 12h10M5 18h14"],
                            ["right", "Direita", "M4 6h16M10 12h10M7 18h13"],
                          ] as const
                        ).map(([a, label, d]) => (
                          <button key={a} type="button" className={`${tabItem(sel.align === a)} !px-2`} aria-pressed={sel.align === a} title={label} aria-label={label} onClick={() => setAlign(a)}>
                            <Icon d={d} className="size-4" />
                          </button>
                        ))}
                      </span>
                      <button type="button" className="grid size-8 place-items-center rounded-lg border border-line text-muted hover:bg-sunken hover:text-ink" onClick={resetSize} title="Restaurar tamanho e alinhamento" aria-label="Restaurar tamanho e alinhamento">
                        <Icon d="M3 12a9 9 0 1 0 3-6.7L3 8M3 3v5h5" className="size-4" />
                      </button>
                    </div>
                    <p className="text-xs text-faint">Dica: arraste as bordas do item na página.</p>
                  </Fold>

                  {sel.free || sel.inFree || (sel.container && !sel.grid && !sel.inGrid) ? (
                    <Fold
                      key={sel.free || sel.inFree ? "livre-ativa" : "livre"}
                      id={sel.free || sel.inFree ? "livre-ativa" : "livre"}
                      title="Mover livre"
                      icon="M5 9l-3 3 3 3M9 5l3-3 3 3M15 19l-3 3-3-3M19 9l3 3-3 3M2 12h20M12 2v20"
                      summary={sel.free ? `Tela livre · ${sel.free.h}px` : sel.inFree ? `x ${sel.inFree.x}% · y ${sel.inFree.y}px` : "Arrastar para qualquer ponto"}
                      defaultOpen={Boolean(sel.free || sel.inFree)}
                    >
                      <FreeControls
                        free={sel.free}
                        inFree={sel.inFree}
                        container={sel.container}
                        onMake={makeFree}
                        onRemove={removeFree}
                        onHeight={(px) => applyStyle(sel.id, { "min-height": `${px}px` })}
                        onPos={setFreePos}
                        onCenter={centerFree}
                        onLayer={freeLayer}
                      />
                    </Fold>
                  ) : null}

                  {(sel.grid || sel.inGrid || sel.container) && !sel.free && !sel.inFree ? (
                    <Fold
                      key={sel.grid || sel.inGrid ? "grade-ativa" : "grade-livre"}
                      id={sel.grid || sel.inGrid ? "grade-ativa" : "grade-livre"}
                      title="Grade"
                      icon="M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z"
                      summary={sel.grid ? `${sel.grid.cols} colunas` : sel.inGrid ? `Ocupa ${sel.inGrid.colSpan} × ${sel.inGrid.rowSpan} casas` : "Organizar em colunas e linhas"}
                      defaultOpen={Boolean(sel.grid || sel.inGrid)}
                    >
                      <GridControls grid={sel.grid} inGrid={sel.inGrid} parentCols={sel.parentCols} container={sel.container} onMake={makeGrid} onRemove={removeGrid} onVar={setGridVar} onPlace={setPlacement} />
                    </Fold>
                  ) : null}

                  <Fold id="animacao" title="Animação e efeitos" icon="M13 2 3 14h9l-1 8 10-12h-9z" summary={sel.anim || sel.hover ? [sel.anim && "entrada", sel.hover && "ao passar o mouse"].filter(Boolean).join(" · ") : "Nenhuma"}>
                    <MotionControls anim={sel.anim} delay={sel.delay} hover={sel.hover} isSvg={false} onAttr={setMotionAttr} onReplay={replayAnim} onIcon={replaceIcon} />
                  </Fold>

                  <Fold id="organizar" title="Organizar" icon="M7 4v16M3 8l4-4 4 4M17 20V4M13 16l4 4 4-4" summary="Ordem, estilo e Meus blocos">
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" className={btnSm} onClick={() => moveSelected(-1)} title="Troca de lugar com o anterior">
                        ↑ Subir
                      </button>
                      <button type="button" className={btnSm} onClick={() => moveSelected(1)} title="Troca de lugar com o próximo">
                        ↓ Descer
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <button type="button" className={btnSm} onClick={copyStyle} title="Copia cores, fonte, tamanho e cantos (Ctrl+Alt+C)">
                        Copiar estilo
                      </button>
                      <button type="button" className={btnSm} onClick={pasteStyle} title="Aplica o estilo copiado aqui (Ctrl+Alt+V)">
                        Colar estilo
                      </button>
                    </div>
                    <button type="button" className={btnSm} onClick={() => void saveSectionAsBlock()} title="Guarda a seção deste item para inserir em outros sites">
                      ★ Salvar a seção em Meus blocos
                    </button>
                  </Fold>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3 rounded-xl border border-dashed border-line p-4 text-sm text-muted">
                  <p className="font-medium text-ink">Nada selecionado</p>
                  <ol className="grid list-decimal gap-1.5 pl-4">
                    <li>Deixe a prévia no modo <b className="text-ink">✎ Editar</b>.</li>
                    <li>Clique em um texto, imagem, botão ou bloco.</li>
                    <li>Aperte e arraste para mover; puxe as bordas para redimensionar.</li>
                  </ol>
                </div>
              )
            ) : null}

            {tab === "aparencia" ? (
              <div className="grid grid-cols-1 gap-6">
                <div className="grid grid-cols-1 gap-2">
                  {sectionTitle("Kit de marca")}
                  <Select
                    ariaLabel="Kit de marca"
                    value={kitId}
                    onChange={setKitId}
                    placeholder={kits === null ? "Carregando…" : kits.length ? "Escolha o kit do cliente" : "Nenhum kit ainda"}
                    options={(kits ?? []).map((k) => ({ value: k.id, label: k.name, dot: k.colors.primary }))}
                  />
                  {kit ? (
                    <div className="grid grid-cols-1 gap-3 rounded-xl border border-line p-3">
                      <KitSwatches kit={kit} />
                      <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
                        {(
                          [
                            ["colors", "Cores", Object.keys(kit.colors).length > 0],
                            ["fonts", "Fontes", Boolean(kit.fonts.display || kit.fonts.text)],
                            ["logo", "Logo", Boolean(kit.logo)],
                            ["business", "Nome", Boolean(kit.business)],
                            ["whatsapp", "WhatsApp", Boolean(kit.whatsapp)],
                          ] as const
                        ).map(([k, label, has]) => (
                          <label key={k} className={`flex items-center gap-2 ${has ? "" : "opacity-50"}`}>
                            <input type="checkbox" className="size-4 accent-emerald-700" disabled={!has} checked={has && parts[k]} onChange={(e) => setParts({ ...parts, [k]: e.target.checked })} />
                            {label}
                          </label>
                        ))}
                      </div>
                      <button type="button" className={btnPrimary} onClick={applyKit}>
                        Aplicar kit neste site
                      </button>
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btnSm} onClick={() => setKitSheet(emptyKit())}>
                      + Novo kit
                    </button>
                    <button type="button" className={btnSm} onClick={kitFromThisSite} title="Cria um kit com as cores e fontes atuais">
                      Salvar visual como kit
                    </button>
                    {kit ? (
                      <button type="button" className={btnSm} onClick={() => setKitSheet({ ...kit })}>
                        Editar kit
                      </button>
                    ) : null}
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {sectionTitle("Cores do site")}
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
                              onBlur={() => commit()}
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
                          onBlur={() => commit()}
                          aria-label={`Valor da cor ${prettyVar(v.name)}`}
                        />
                      </label>
                    );
                  })}
                </div>

                {fonts.length ? (
                  <div className="grid grid-cols-1 gap-3">
                    {sectionTitle("Fontes")}
                    {fonts.map((v) => {
                      const original = firstFamily(v.value);
                      const current = firstFamily(overrides[v.name] ?? v.value);
                      return (
                        <div key={v.name} className="grid grid-cols-1 gap-1">
                          <span className="text-xs capitalize text-muted">{prettyVar(v.name)}</span>
                          <Select ariaLabel={`Fonte ${prettyVar(v.name)}`} value={current} onChange={(f) => setFont(v, f)} options={fontOptions([original, current], { [original]: "original" })} searchable />
                        </div>
                      );
                    })}
                  </div>
                ) : null}
                <button type="button" className={btnSm} onClick={() => applyOverrides({})} disabled={!Object.keys(overrides).length}>
                  Voltar cores e fontes originais
                </button>
              </div>
            ) : null}

            {tab === "dados" ? (
              <div className="grid grid-cols-1 gap-6">
                <form
                  className="grid grid-cols-1 gap-2"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const full = waDigits(new FormData(e.currentTarget).get("wa") as string);
                    if (full.length < 12) return showToast("WhatsApp com DDD, ex.: (54) 99999-0000");
                    applyReplace(whats || SAMPLE_WHATSAPP, full, "WhatsApp trocado");
                  }}
                >
                  {sectionTitle("WhatsApp do cliente")}
                  <div className="flex gap-2">
                    <input id="wa" name="wa" className={inputClass} placeholder="(54) 99999-0000" inputMode="tel" aria-label="WhatsApp do cliente" />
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
                  {sectionTitle("Trocar um texto no site inteiro")}
                  <input className={inputClass} value={find} onChange={(e) => setFind(e.target.value)} placeholder="Procurar (ex.: Navalha & Cia)" aria-label="Localizar" />
                  <input className={inputClass} value={repl} onChange={(e) => setRepl(e.target.value)} placeholder="Trocar por (ex.: nome do cliente)" aria-label="Substituir por" />
                  <button type="submit" className={btnSm} disabled={!find}>
                    Trocar em todo o site
                  </button>
                </form>

                <div className="grid grid-cols-1 gap-2">
                  {sectionTitle("Logo")}
                  <button type="button" className={btnSm} onClick={selectLogo}>
                    Selecionar o logo do topo
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-2">
                  {sectionTitle(`Fotos do site (${images.length})`)}
                  {images.length ? (
                    <ul className="grid grid-cols-2 gap-2">
                      {images.map((url) => (
                        <li key={url}>
                          <button type="button" onClick={() => void swapImage(url)} className="group relative block aspect-[4/3] w-full overflow-hidden rounded-xl border border-line bg-sunken" title="Trocar foto">
                            <img src={assetUrl(url)} alt="" className="size-full object-cover" />
                            <span className="absolute inset-0 grid place-items-center bg-ink/55 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                              Trocar
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-sm text-muted">Este site ainda não tem fotos.</p>
                  )}
                </div>
              </div>
            ) : null}
          </div>
        </aside>
      </div>

      {kitSheet ? (
        <KitSheet
          initial={kitSheet}
          clients={clients}
          showToast={showToast}
          onClose={() => setKitSheet(null)}
          onSaved={(k) => {
            setKitSheet(null);
            setKits((list) => [k, ...(list ?? []).filter((x) => x.id !== k.id)]);
            setKitId(k.id);
            setTab("aparencia");
          }}
        />
      ) : null}
    </section>
  );
}
