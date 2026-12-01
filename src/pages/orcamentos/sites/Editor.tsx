import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { orcamentosApi } from "../../../lib/orcamentos/api";
import type {
  BrandKit,
  BrandKitDraft,
  OrcamentoClient,
} from "../../../types/orcamentos";
import {
  btn,
  btnDanger,
  btnPrimary,
  btnSm,
  cardClass,
  inputClass,
  labelClass,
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
import { FONT_FALLBACK, fontKind, fontOptions } from "./fonts";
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
import { BlocksPanel, MotionControls } from "./builder/BuilderPanels";
import { ensureBuilderKit } from "./builder/kit";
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

type PanelTab = "marca" | "blocos" | "estilo" | "conteudo" | "item";
type Sel = {
  id: string;
  tag: string;
  href: string;
  src: string;
  alt: string;
  text: boolean;
  anim: string;
  delay: string;
  hover: string;
  isSvg: boolean;
};

const toHex = (v: string) => {
  const m = v.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i);
  if (!m) return null;
  return m[1].length === 3
    ? `#${m[1].replace(/./g, (c) => c + c)}`
    : `#${m[1]}`;
};
const prettyVar = (name: string) =>
  name.replace(/^--/, "").replace(/[-_]/g, " ");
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
};

/** WhatsApp digitado → só dígitos com 55. */
const waDigits = (v: string) => {
  const d = v.replace(/\D/g, "");
  return d.length <= 11 ? `55${d}` : d;
};

/** Famílias de fonte trocadas (para o link do Google Fonts). */
const familiesOf = (over: Record<string, string>, vars: CssVar[]) =>
  Object.entries(over)
    .filter(([k]) => vars.some((x) => x.name === k && x.kind === "font"))
    .map(([, v]) => firstFamily(v));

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
  const [tab, setTab] = useState<PanelTab>("marca");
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
  }, [mode]);

  const select = useCallback(
    (el: HTMLElement | null, from: "local" | "remote" = "local") => {
      markSelected(frameDoc(), el);
      if (!el) {
        setSel(null);
        return;
      }
      const tag = el.tagName.toLowerCase();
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
      });
      setTab("item");
      if (from === "local")
        chan.current?.post({ t: "select", id: el.getAttribute(EDIT_ATTR) });
    },
    [],
  );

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
      if (srcRef.current) setSrcdoc(`${previewHtml(srcRef.current)}<!-- ${Date.now()} -->`);
      return;
    }
    const d = frameDoc();
    if (!d || !w) return;
    if (scrollRef.current) w.scrollTo(0, scrollRef.current);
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
      onSelect: (el) => select(el),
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
    const fams = familiesOf(next, vars);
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
    byId(srcRef.current, sel.id)?.remove();
    const d = frameDoc();
    if (d) byId(d, sel.id)?.remove();
    setSel(null);
    refreshPanels();
    commit();
  };

  const duplicateSelected = () => {
    if (!sel || !srcRef.current) return;
    const el = byId(srcRef.current, sel.id);
    if (!el) return;
    const copy = el.cloneNode(true) as HTMLElement;
    [copy, ...Array.from(copy.querySelectorAll(`[${EDIT_ATTR}]`))].forEach(
      (n) => n.removeAttribute(EDIT_ATTR),
    );
    el.after(copy);
    afterStructural();
  };

  const moveSelected = (dir: -1 | 1) => {
    if (!sel || !srcRef.current) return;
    const el = byId(srcRef.current, sel.id);
    const sib = dir < 0 ? el?.previousElementSibling : el?.nextElementSibling;
    if (!el || !sib) return;
    if (dir < 0) sib.before(el);
    else sib.after(el);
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
    if (tab === "marca" && kits === null) void loadKits();
  }, [tab, kits, loadKits]);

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
      writeFontLink(doc, familiesOf(next, vars));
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

  const colors = useMemo(() => vars.filter((v) => v.kind === "color"), [vars]);
  const fonts = useMemo(() => vars.filter((v) => v.kind === "font"), [vars]);

  if (!draft)
    return (
      <div
        className="h-[70vh] animate-pulse rounded-2xl bg-sunken/60"
        aria-hidden
      />
    );

  const frameH = standalone
    ? "h-[60vh] lg:h-[calc(100dvh-9.5rem)]"
    : "h-[65vh] lg:h-[calc(100dvh-15rem)]";

  return (
    <section
      className="grid grid-cols-1 gap-4"
      aria-label={`Editor: ${draft.name}`}
    >
      {/* Barra superior */}
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" className={btnSm} onClick={onClose}>
          {standalone ? "Fechar" : "← Modelos"}
        </button>
        <input
          className={`${inputClass} !min-h-9 min-w-0 flex-1 !py-1.5 font-medium sm:max-w-xs`}
          value={draft.name}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          aria-label="Nome do site"
        />
        <span className="hidden text-xs text-faint sm:inline">
          {saved ? `Salvo às ${saved}` : "Salvo no navegador"}
          {linked ? " · janela de prévia conectada" : ""}
        </span>
        <span className="ml-auto flex flex-wrap items-center gap-2">
          <span className="flex gap-1">
            <button
              type="button"
              className={btnSm}
              disabled={!hist.undo}
              onClick={() => undo(-1)}
              title="Desfazer (Ctrl+Z)"
            >
              Desfazer
            </button>
            <button
              type="button"
              className={btnSm}
              disabled={!hist.redo}
              onClick={() => undo(1)}
              title="Refazer (Ctrl+Shift+Z)"
            >
              Refazer
            </button>
          </span>
          {!standalone ? (
            <a
              className={btnSm}
              href={editorUrl(id)}
              target="_blank"
              rel="noopener"
              title="Abre o editor numa aba só para ele"
            >
              <Icon
                d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"
                className="size-3.5"
              />
              Nova aba
            </a>
          ) : null}
          <button
            type="button"
            className={btnSm}
            title="Prévia ao vivo numa janela separada (ex.: segundo monitor). Dá para editar textos nela também."
            onClick={() =>
              window.open(
                previewUrl(id),
                `site-preview-${id}`,
                "popup,width=1366,height=900",
              )
            }
          >
            <Icon d="M3 5h18v12H3zM8 21h8M12 17v4" className="size-3.5" />
            Prévia em outra janela
          </button>
          <button
            type="button"
            className={btn}
            disabled={busy}
            onClick={() => void doExport(true)}
          >
            Ver como cliente
          </button>
          <button
            type="button"
            className={btnPrimary}
            disabled={busy}
            onClick={() => void doExport(false)}
          >
            {busy ? "Gerando…" : "Baixar .html"}
          </button>
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Prévia */}
        <div className="grid min-w-0 grid-cols-1 gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className={tabList} role="group" aria-label="Modo">
              <button
                type="button"
                className={tabItem(mode === "edit")}
                aria-pressed={mode === "edit"}
                onClick={() => setMode("edit")}
              >
                Editar
              </button>
              <button
                type="button"
                className={tabItem(mode === "browse")}
                aria-pressed={mode === "browse"}
                onClick={() => setMode("browse")}
              >
                Navegar
              </button>
            </div>
            <div
              className={`${tabList} hidden sm:flex`}
              role="group"
              aria-label="Tamanho da tela"
            >
              {(["desktop", "tablet", "mobile"] as Device[]).map((dv) => (
                <button
                  key={dv}
                  type="button"
                  className={tabItem(device === dv)}
                  aria-pressed={device === dv}
                  onClick={() => setDevice(dv)}
                >
                  {dv === "desktop"
                    ? "Computador"
                    : dv === "tablet"
                      ? "Tablet"
                      : "Celular"}
                </button>
              ))}
            </div>
          </div>
          <div className="relative overflow-x-auto rounded-2xl border border-line bg-sunken/50 p-0 sm:p-3">
            <iframe
              ref={frameRef}
              title="Prévia do site"
              sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
              srcDoc={srcdoc}
              onLoad={onFrameLoad}
              className={`mx-auto block rounded-xl border border-line bg-white shadow-float transition-[width] duration-300 ${frameH}`}
              style={{ width: DEVICE_W[device], maxWidth: "100%" }}
            />
          </div>
          <p className="text-xs text-muted">
            {mode === "edit"
              ? "Clique num texto para escrever por cima; clique numa imagem ou bloco para ver as opções na aba Item."
              : "Modo navegar: clique e role como o cliente vai ver, com as animações."}
          </p>
        </div>

        {/* Painel */}
        <aside
          className={`${cardClass} !p-4 min-w-0 self-start lg:sticky lg:top-4 lg:max-h-[calc(100dvh-6rem)] lg:overflow-y-auto`}
        >
          <div className={`${tabList} mb-4`} role="tablist" aria-label="Opções">
            {(
              [
                ["marca", "Marca"],
                ["blocos", "Blocos"],
                ["estilo", "Estilo"],
                ["conteudo", "Conteúdo"],
                ["item", "Item"],
              ] as const
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={tab === k}
                className={`${tabItem(tab === k)} flex-1 !px-2`}
                onClick={() => setTab(k)}
              >
                {label}
              </button>
            ))}
          </div>

          {tab === "blocos" ? (
            <BlocksPanel onInsert={insertSection} hasSelection={Boolean(sel)} showToast={showToast} version={blocksVersion} />
          ) : null}

          {tab === "marca" ? (
            <div className="grid grid-cols-1 gap-5">
              <div className="grid grid-cols-1 gap-2">
                <p className={labelClass}>Kit de marca</p>
                <Select
                  ariaLabel="Kit de marca"
                  value={kitId}
                  onChange={setKitId}
                  placeholder={
                    kits === null
                      ? "Carregando…"
                      : kits.length
                        ? "Escolha um kit"
                        : "Nenhum kit ainda"
                  }
                  options={(kits ?? []).map((k) => ({
                    value: k.id,
                    label: k.name,
                    dot: k.colors.primary,
                  }))}
                />
                {kit ? (
                  <div className="grid grid-cols-1 gap-3 rounded-xl border border-line p-3">
                    <KitSwatches kit={kit} />
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-sm">
                      {(
                        [
                          [
                            "colors",
                            "Cores",
                            Object.keys(kit.colors).length > 0,
                          ],
                          [
                            "fonts",
                            "Fontes",
                            Boolean(kit.fonts.display || kit.fonts.text),
                          ],
                          ["logo", "Logo", Boolean(kit.logo)],
                          ["business", "Nome", Boolean(kit.business)],
                          ["whatsapp", "WhatsApp", Boolean(kit.whatsapp)],
                        ] as const
                      ).map(([k, label, has]) => (
                        <label
                          key={k}
                          className={`flex items-center gap-2 ${has ? "" : "opacity-50"}`}
                        >
                          <input
                            type="checkbox"
                            className="size-4 accent-emerald-700"
                            disabled={!has}
                            checked={has && parts[k]}
                            onChange={(e) =>
                              setParts({ ...parts, [k]: e.target.checked })
                            }
                          />
                          {label}
                        </label>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={btnPrimary}
                      onClick={applyKit}
                    >
                      Aplicar kit neste site
                    </button>
                    <p className="text-xs text-faint">
                      Dá para desfazer. Depois ajuste cores e fontes na aba
                      Estilo.
                    </p>
                  </div>
                ) : null}
              </div>
              <div className="grid grid-cols-1 gap-2 border-t border-line pt-4">
                <button
                  type="button"
                  className={btn}
                  onClick={() => setKitSheet(emptyKit())}
                >
                  Novo kit (site, print ou manual)
                </button>
                <button
                  type="button"
                  className={btnSm}
                  onClick={kitFromThisSite}
                >
                  Salvar o visual deste site como kit
                </button>
                {kit ? (
                  <button
                    type="button"
                    className={btnSm}
                    onClick={() => setKitSheet({ ...kit })}
                  >
                    Editar o kit escolhido
                  </button>
                ) : null}
              </div>
            </div>
          ) : null}

          {tab === "estilo" ? (
            <div className="grid grid-cols-1 gap-6">
              <div className="grid grid-cols-1 gap-2">
                <p className={labelClass}>Cores</p>
                {colors.map((v) => {
                  const value = overrides[v.name] ?? v.value;
                  const hex = toHex(value);
                  return (
                    <label
                      key={v.name}
                      className="flex items-center gap-3 rounded-xl border border-line px-3 py-2"
                    >
                      <span
                        className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-line"
                        style={{ background: value }}
                      >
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
                      <span className="min-w-0 flex-1 truncate text-sm capitalize">
                        {prettyVar(v.name)}
                      </span>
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
                  <p className={labelClass}>Fontes</p>
                  {fonts.map((v) => {
                    const original = firstFamily(v.value);
                    const current = firstFamily(overrides[v.name] ?? v.value);
                    return (
                      <div key={v.name} className="grid grid-cols-1 gap-1">
                        <span className="text-xs capitalize text-muted">
                          {prettyVar(v.name)}
                        </span>
                        <Select
                          ariaLabel={`Fonte ${prettyVar(v.name)}`}
                          value={current}
                          onChange={(f) => setFont(v, f)}
                          options={fontOptions([original, current], {
                            [original]: "original",
                          })}
                          searchable
                        />
                      </div>
                    );
                  })}
                </div>
              ) : null}
              <button
                type="button"
                className={btnSm}
                onClick={() => applyOverrides({})}
                disabled={!Object.keys(overrides).length}
              >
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
                  const full = waDigits(
                    new FormData(e.currentTarget).get("wa") as string,
                  );
                  if (full.length < 12)
                    return showToast("WhatsApp com DDD, ex.: (54) 99999-0000");
                  applyReplace(
                    whats || SAMPLE_WHATSAPP,
                    full,
                    "WhatsApp trocado",
                  );
                }}
              >
                <label htmlFor="wa" className={labelClass}>
                  WhatsApp do cliente
                </label>
                <div className="flex gap-2">
                  <input
                    id="wa"
                    name="wa"
                    className={inputClass}
                    placeholder="(54) 99999-0000"
                    inputMode="tel"
                  />
                  <button type="submit" className={btnSm}>
                    Aplicar
                  </button>
                </div>
                <p className="text-xs text-faint">
                  Troca o número em todos os botões e mensagens. Atual:{" "}
                  {whats || "não encontrado"}
                </p>
              </form>

              <form
                className="grid grid-cols-1 gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  applyReplace(find, repl, "Substituído");
                }}
              >
                <p className={labelClass}>Localizar e substituir</p>
                <input
                  className={inputClass}
                  value={find}
                  onChange={(e) => setFind(e.target.value)}
                  placeholder="Ex.: Navalha & Cia"
                  aria-label="Localizar"
                />
                <input
                  className={inputClass}
                  value={repl}
                  onChange={(e) => setRepl(e.target.value)}
                  placeholder="Nome do cliente"
                  aria-label="Substituir por"
                />
                <button type="submit" className={btnSm} disabled={!find}>
                  Substituir em todo o site
                </button>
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
                          <img
                            src={assetUrl(url)}
                            alt=""
                            className="size-full object-cover"
                          />
                          <span className="absolute inset-0 grid place-items-center bg-ink/55 text-xs font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                            Trocar
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-muted">
                    Este modelo não usa fotos.
                  </p>
                )}
              </div>
            </div>
          ) : null}

          {tab === "item" ? (
            sel ? (
              <div className="grid grid-cols-1 gap-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-semibold">
                    {TAG_LABEL[sel.tag] ?? `<${sel.tag}>`}
                  </p>
                  <button
                    type="button"
                    className={btnSm}
                    onClick={selectParent}
                  >
                    Bloco de fora
                  </button>
                </div>
                {sel.text ? (
                  <p className="rounded-lg bg-sunken/60 px-3 py-2 text-sm text-muted">
                    Escreva direto na página. Esc termina a edição.
                  </p>
                ) : null}

                {sel.tag === "img" ? (
                  <div className="grid grid-cols-1 gap-2">
                    <img
                      src={assetUrl(sel.src)}
                      alt=""
                      className="max-h-40 w-full rounded-xl border border-line object-cover"
                    />
                    <button
                      type="button"
                      className={btnPrimary}
                      onClick={() => void swapImage(sel.src)}
                    >
                      Trocar imagem
                    </button>
                    <label className="grid grid-cols-1 gap-1">
                      <span className={labelClass}>
                        Descrição (acessibilidade e Google)
                      </span>
                      <input
                        className={inputClass}
                        value={sel.alt}
                        onChange={(e) => editAttr("alt", e.target.value)}
                        onBlur={() => commit()}
                      />
                    </label>
                  </div>
                ) : null}

                {sel.href || sel.tag === "a" ? (
                  <label className="grid grid-cols-1 gap-1">
                    <span className={labelClass}>Link</span>
                    <input
                      className={inputClass}
                      value={sel.href}
                      onChange={(e) => editAttr("href", e.target.value)}
                      onBlur={() => commit()}
                      placeholder="https://…"
                    />
                  </label>
                ) : null}

                {sel.tag !== "img" ? (
                  <button
                    type="button"
                    className={btn}
                    onClick={() => void imageIntoSelected()}
                  >
                    <Icon
                      d="M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5"
                      className="size-4"
                    />
                    Trocar por imagem (logo)
                  </button>
                ) : null}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    className={btnSm}
                    onClick={() => moveSelected(-1)}
                  >
                    ↑ Subir
                  </button>
                  <button
                    type="button"
                    className={btnSm}
                    onClick={() => moveSelected(1)}
                  >
                    ↓ Descer
                  </button>
                  <button
                    type="button"
                    className={btnSm}
                    onClick={duplicateSelected}
                  >
                    Duplicar
                  </button>
                </div>
                <button
                  type="button"
                  className={btnDanger}
                  onClick={removeSelected}
                >
                  Remover da página
                </button>
                <MotionControls
                  anim={sel.anim}
                  delay={sel.delay}
                  hover={sel.hover}
                  isSvg={sel.isSvg}
                  onAttr={setMotionAttr}
                  onReplay={replayAnim}
                  onIcon={replaceIcon}
                  onSelectSection={selectSection}
                  onSaveBlock={() => void saveSectionAsBlock()}
                />
              </div>
            ) : (
              <p className="text-sm text-muted">
                Clique em qualquer texto, imagem ou bloco na prévia (modo
                Editar) para ver as opções aqui.
              </p>
            )
          ) : null}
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
            setKits((list) => [
              k,
              ...(list ?? []).filter((x) => x.id !== k.id),
            ]);
            setKitId(k.id);
            setTab("marca");
          }}
        />
      ) : null}
    </section>
  );
}
