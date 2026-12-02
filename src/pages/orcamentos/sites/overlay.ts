/**
 * Camada de edição dentro da prévia (estilo Canva): moldura no item
 * selecionado, alça para arrastar, alças de tamanho, barra flutuante com
 * ações e linha azul mostrando onde o item vai cair.
 *
 * O layout dos sites é em fluxo (responsivo), então arrastar REORDENA: o item
 * vai antes/depois de outro, em qualquer seção. Redimensionar grava estilos
 * simples (largura em %, altura, tamanho da letra) que continuam responsivos.
 */
import { EDIT_ATTR, hasOwnText } from "./templateDoc";

export const OVERLAY_ID = "de-ov";

export type StyleProps = Record<string, string | null>;
export type OverlayAction = "up" | "down" | "dup" | "del" | "parent" | "more" | "esc" | "undo" | "redo" | "wide" | "copystyle" | "pastestyle";
export type TextCmd = "font" | "size+" | "size-" | "bold" | "italic" | "underline" | "color" | "link";
export type DropTarget =
  | { kind: "grid"; grid: string; cell: GridCell }
  | { kind: "flow"; id: string; where: "before" | "after" }
  /** Tela livre: x em % da largura, y em px a partir do topo. */
  | { kind: "free"; free: string; x: number; y: number };

export type GridCell = { col: number; row: number; colSpan: number; rowSpan: number };

export type OverlayHandlers = {
  onMove: (dragId: string, targetId: string, where: "before" | "after") => void;
  /** Soltou numa célula de uma grade (data-grid). */
  onGridDrop: (dragId: string, gridId: string, cell: GridCell) => void;
  /** Soltou um item de fora dentro de uma tela livre. */
  onFreeDrop: (dragId: string, freeId: string, x: number, y: number) => void;
  onResize: (id: string, props: StyleProps) => void;
  onAction: (action: OverlayAction) => void;
  label: (el: HTMLElement) => string;
  /** Modo Editar ligado? (arrastar direto pelo item só funciona nele) */
  editing: () => boolean;
  /** Seleciona o item que começou a ser arrastado sem estar selecionado. */
  onPick: (el: HTMLElement) => void;
  /** Barra de texto (fonte, tamanho, negrito…). */
  onText: (cmd: TextCmd, value?: string) => void;
  fonts: () => string[];
  palette: () => { label: string; value: string }[];
  /** Soltou na página algo arrastado do painel (elemento ou upload). */
  onExternalDrop: (payload: string, target: DropTarget | null, onImageId: string | null) => void;
};

/** Tipo de dado do arrastar-do-painel (Elementos / Uploads). */
export const EXTERNAL_DRAG = "application/x-devbossle";

const CSS = `
#${OVERLAY_ID}{position:fixed;inset:0;pointer-events:none;z-index:2147483000;font:600 12px/1 system-ui,sans-serif}
#${OVERLAY_ID} *{box-sizing:border-box}
#${OVERLAY_ID} .ov-box{position:absolute;border:2px solid #2f8f6a;border-radius:3px;box-shadow:0 0 0 1px rgba(255,255,255,.7)}
#${OVERLAY_ID} .ov-bar{position:absolute;display:flex;gap:2px;align-items:center;padding:3px;border-radius:10px;background:#16241e;color:#fff;pointer-events:auto;box-shadow:0 6px 20px rgba(0,0,0,.25);white-space:nowrap}
#${OVERLAY_ID} .ov-bar button{all:unset;display:grid;place-items:center;min-width:28px;height:28px;padding:0 6px;border-radius:7px;cursor:pointer;color:#fff;font:600 12px/1 system-ui,sans-serif}
#${OVERLAY_ID} .ov-bar button:hover{background:rgba(255,255,255,.14)}
#${OVERLAY_ID} .ov-bar .ov-grip{cursor:grab;font-size:16px;letter-spacing:-2px}
#${OVERLAY_ID} .ov-bar .ov-label{padding:0 8px;color:#a8e6c9;font-weight:700}
#${OVERLAY_ID} .ov-bar .ov-sep{width:1px;height:18px;background:rgba(255,255,255,.2);margin:0 2px}
#${OVERLAY_ID} .ov-h{position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:4px;background:#fff;border:2px solid #2f8f6a;pointer-events:auto;box-shadow:0 1px 4px rgba(0,0,0,.25)}
#${OVERLAY_ID} .ov-h[data-h=e]{cursor:ew-resize;height:26px;margin-top:-13px;width:10px;margin-left:-5px}
#${OVERLAY_ID} .ov-h[data-h=s]{cursor:ns-resize;width:26px;margin-left:-13px;height:10px;margin-top:-5px}
#${OVERLAY_ID} .ov-h[data-h=se]{cursor:nwse-resize}
#${OVERLAY_ID} .ov-h[data-h=w]{cursor:ew-resize;height:26px;margin-top:-13px;width:10px;margin-left:-5px}
#${OVERLAY_ID} .ov-h[data-h=n]{cursor:ns-resize;width:26px;margin-left:-13px;height:10px;margin-top:-5px}
#${OVERLAY_ID} .ov-badge{position:absolute;padding:4px 8px;border-radius:6px;background:#2f8f6a;color:#fff;white-space:nowrap}
#${OVERLAY_ID} .ov-drop{position:absolute;background:#2f6fed;border-radius:3px;box-shadow:0 0 0 3px rgba(47,111,237,.25)}
#${OVERLAY_ID} .ov-grid{position:absolute;inset:0}
#${OVERLAY_ID} .ov-cell{position:absolute;border:1px dashed rgba(47,111,237,.55);background:rgba(47,111,237,.04);border-radius:4px}
#${OVERLAY_ID} .ov-cell.on{background:rgba(47,111,237,.18);border:2px solid #2f6fed}
#${OVERLAY_ID} .ov-ghost{position:absolute;padding:6px 10px;border-radius:8px;background:#2f6fed;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.25)}
#${OVERLAY_ID} .ov-multi{position:absolute;border:2px dashed #2f8f6a;border-radius:3px;background:rgba(47,143,106,.06)}
#${OVERLAY_ID} .ov-guide{position:absolute;border-left:2px dashed #e0457b}
#${OVERLAY_ID} .ov-guide-h{position:absolute;border-top:2px dashed #e0457b}
#${OVERLAY_ID} .ov-free{position:absolute;border:2px dashed #2f6fed;border-radius:6px;background:rgba(47,111,237,.05)}
#${OVERLAY_ID} .ov-bar select{all:unset;height:28px;padding:0 8px;border-radius:7px;background:rgba(255,255,255,.1);color:#fff;font:600 12px/28px system-ui,sans-serif;max-width:130px;cursor:pointer}
#${OVERLAY_ID} .ov-bar select option{color:#111}
#${OVERLAY_ID} .ov-bar button.on{background:rgba(168,230,201,.28);color:#a8e6c9}
#${OVERLAY_ID} .ov-size{min-width:30px;text-align:center;color:#cfe9dc}
#${OVERLAY_ID} .ov-pop{position:absolute;display:grid;grid-template-columns:repeat(6,22px);gap:5px;padding:8px;border-radius:10px;background:#16241e;pointer-events:auto;box-shadow:0 8px 24px rgba(0,0,0,.3)}
#${OVERLAY_ID} .ov-pop button{all:unset;width:22px;height:22px;border-radius:6px;border:1px solid rgba(255,255,255,.3);cursor:pointer}
#${OVERLAY_ID} .ov-pop input{grid-column:span 6;width:100%;height:26px;border:0;padding:0;background:none;cursor:pointer}
#${OVERLAY_ID} .ov-lock{padding:0 6px;color:#ffd27a}
[data-de-dragging]{opacity:.35!important;outline:2px dashed #2f6fed!important}
`;

const ICON = {
  up: "↑",
  down: "↓",
  dup: "⧉",
  del: "🗑",
  parent: "⤒",
  more: "⋯",
};

/** O pai arruma os filhos lado a lado? (decide se a linha de destino é vertical) */
function rowLayout(parent: Element | null, w: Window): boolean {
  if (!parent) return false;
  const cs = w.getComputedStyle(parent);
  if (cs.display.includes("flex")) return !cs.flexDirection.startsWith("column");
  if (cs.display.includes("grid")) return cs.gridTemplateColumns.trim().split(/\s+/).length > 1;
  return cs.display.includes("inline");
}

/** Trilhas (colunas e linhas) de uma grade, em coordenadas da janela. */
export function gridTracks(grid: Element, w: Window) {
  const cs = w.getComputedStyle(grid);
  const r = grid.getBoundingClientRect();
  const x0 = r.left + parseFloat(cs.borderLeftWidth) + parseFloat(cs.paddingLeft);
  const y0 = r.top + parseFloat(cs.borderTopWidth) + parseFloat(cs.paddingTop);
  const gapX = parseFloat(cs.columnGap) || 0;
  const gapY = parseFloat(cs.rowGap) || 0;
  const sizes = (v: string) => v.split(/\s+/).map(parseFloat).filter((n) => Number.isFinite(n));
  const build = (list: number[], start: number, gap: number) => {
    let at = start;
    return list.map((size) => {
      const t = { start: at, end: at + size };
      at += size + gap;
      return t;
    });
  };
  const cols = build(sizes(cs.gridTemplateColumns), x0, gapX);
  const rows = build(sizes(cs.gridTemplateRows), y0, gapY);
  // Uma linha a mais embaixo, para soltar abaixo do que já existe
  const rowH = parseFloat(cs.getPropertyValue("--row-h")) || (rows.at(-1) ? rows.at(-1)!.end - rows.at(-1)!.start : 80);
  const last = rows.at(-1)?.end ?? y0 - gapY;
  rows.push({ start: last + gapY, end: last + gapY + rowH });
  return { cols, rows };
}

const indexAt = (tracks: { start: number; end: number }[], v: number) => {
  for (let i = 0; i < tracks.length; i += 1) if (v <= tracks[i].end + 4) return i;
  return tracks.length - 1;
};

/** Coluna/linha e extensão atuais de um item numa grade ("2 / span 3"). */
export function placement(el: HTMLElement): { col: number; row: number; colSpan: number; rowSpan: number } {
  const parse = (v: string) => {
    const m = v.match(/^\s*(\d+)\s*\/\s*span\s+(\d+)/);
    return m ? { start: Number(m[1]), span: Number(m[2]) } : { start: 0, span: Number(v.match(/span\s+(\d+)/)?.[1] ?? 1) };
  };
  const c = parse(el.style.gridColumn);
  const r = parse(el.style.gridRow);
  return { col: c.start, row: r.start, colSpan: c.span, rowSpan: r.span };
}

/**
 * Bloco que se move ao apertar e arrastar um item não selecionado: sobe até o
 * primeiro elemento cujo pai organiza filhos lado a lado ou em grade (cartão de
 * uma lista, coluna do topo, item de grade). Sem isso, move o próprio item.
 */
/** Tela livre ativa (no celular ela vira coluna e deixa de ser livre). */
export function freeCanvasOf(el: Element | null): HTMLElement | null {
  const parent = el?.parentElement;
  if (!parent?.hasAttribute("data-free")) return null;
  const w = el!.ownerDocument.defaultView!;
  return w.getComputedStyle(el!).position === "absolute" ? (parent as HTMLElement) : null;
}

function movableUnit(el: HTMLElement): HTMLElement {
  const w = el.ownerDocument.defaultView!;
  // Dentro de uma tela livre: sempre o item solto inteiro
  for (let cur: HTMLElement | null = el; cur && cur.parentElement; cur = cur.parentElement) {
    if (cur.parentElement.hasAttribute("data-free") && cur.hasAttribute(EDIT_ATTR)) return cur;
  }
  for (let cur: HTMLElement | null = el; cur && cur.parentElement && cur.parentElement !== el.ownerDocument.body; cur = cur.parentElement) {
    const parent = cur.parentElement;
    if (!cur.hasAttribute(EDIT_ATTR)) continue;
    if (parent.hasAttribute("data-grid")) return cur;
    const cs = w.getComputedStyle(parent);
    const many = parent.children.length > 1;
    if (many && (cs.display.includes("grid") || (cs.display.includes("flex") && !cs.flexDirection.startsWith("column")))) return cur;
  }
  return el;
}

export function createOverlay(d: Document, w: Window, h: OverlayHandlers) {
  d.getElementById(OVERLAY_ID)?.remove();
  if (!d.getElementById(`${OVERLAY_ID}-style`)) {
    const st = d.createElement("style");
    st.id = `${OVERLAY_ID}-style`;
    st.textContent = CSS;
    d.head.appendChild(st);
  }
  const root = d.createElement("div");
  root.id = OVERLAY_ID;
  root.setAttribute("aria-hidden", "true");
  const box = d.createElement("div");
  box.className = "ov-box";
  const bar = d.createElement("div");
  bar.className = "ov-bar";
  const badge = d.createElement("div");
  badge.className = "ov-badge";
  const drop = d.createElement("div");
  drop.className = "ov-drop";
  const ghost = d.createElement("div");
  ghost.className = "ov-ghost";
  const gridLayer = d.createElement("div");
  gridLayer.className = "ov-grid";
  const handles = (["e", "s", "se", "w", "n"] as const).map((k) => {
    const el = d.createElement("div");
    el.className = "ov-h";
    el.dataset.h = k;
    el.title =
      k === "w" ? "Arraste para ocupar casas à esquerda" : k === "n" ? "Arraste para ocupar casas acima" : k === "e" ? "Arraste para mudar a largura" : k === "s" ? "Arraste para mudar a altura" : "Arraste para mudar o tamanho";
    return el;
  });

  const btn = (cls: string, text: string, title: string, run?: () => void) => {
    const b = d.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = text;
    b.title = title;
    if (run) b.addEventListener("click", (e) => (e.preventDefault(), e.stopPropagation(), run()));
    // Não tira o foco do texto em edição (negrito/itálico agem só no trecho marcado)
    b.addEventListener("mousedown", (e) => e.preventDefault());
    return b;
  };
  const grip = btn("ov-grip", "⠿", "Arraste para mover");
  const wideBtn = btn("", "↔", "Ocupar a linha inteira da grade (de novo: volta a 1 casa)", () => h.onAction("wide"));
  const label = d.createElement("span");
  label.className = "ov-label";
  const sep = () => Object.assign(d.createElement("span"), { className: "ov-sep" });

  // ---------- Barra de texto (só para textos) ----------
  const textGroup = d.createElement("span");
  textGroup.style.display = "contents";
  const fontSel = d.createElement("select");
  fontSel.title = "Fonte";
  fontSel.addEventListener("change", () => h.onText("font", fontSel.value));
  fontSel.addEventListener("pointerdown", (e) => e.stopPropagation());
  const sizeLbl = Object.assign(d.createElement("span"), { className: "ov-size" });
  const boldB = btn("", "B", "Negrito (Ctrl+B)", () => h.onText("bold"));
  boldB.style.fontWeight = "900";
  const italB = btn("", "I", "Itálico (Ctrl+I)", () => h.onText("italic"));
  italB.style.fontStyle = "italic";
  const undB = btn("", "U", "Sublinhado (Ctrl+U)", () => h.onText("underline"));
  undB.style.textDecoration = "underline";
  const pop = d.createElement("div");
  pop.className = "ov-pop";
  pop.style.display = "none";
  const colorB = btn("", "A", "Cor do texto", () => {
    if (pop.style.display !== "none") return void (pop.style.display = "none");
    pop.replaceChildren();
    for (const c of h.palette()) {
      const sw = btn("", "", c.label, () => {
        h.onText("color", c.value);
        pop.style.display = "none";
      });
      sw.style.background = c.value;
      pop.appendChild(sw);
    }
    const custom = d.createElement("input");
    custom.type = "color";
    custom.title = "Outra cor";
    custom.addEventListener("change", () => {
      h.onText("color", custom.value);
      pop.style.display = "none";
    });
    pop.appendChild(custom);
    const r = colorB.getBoundingClientRect();
    pop.style.display = "grid";
    const pw = pop.offsetWidth;
    const ph = pop.offsetHeight;
    const top = r.bottom + 6 + ph > w.innerHeight ? r.top - ph - 6 : r.bottom + 6;
    Object.assign(pop.style, { left: `${Math.max(4, Math.min(r.left, w.innerWidth - pw - 8))}px`, top: `${Math.max(4, top)}px` });
  });
  colorB.style.textDecoration = "underline 3px";
  textGroup.append(
    sep(),
    fontSel,
    btn("", "−", "Diminuir letra", () => h.onText("size-")),
    sizeLbl,
    btn("", "+", "Aumentar letra", () => h.onText("size+")),
    boldB,
    italB,
    undB,
    colorB,
    btn("", "🔗", "Link", () => h.onText("link")),
  );
  const lockTag = Object.assign(d.createElement("span"), { className: "ov-lock", textContent: "🔒", title: "Bloqueado: destrave na aba Camadas" });

  bar.append(
    grip,
    label,
    sep(),
    btn("", ICON.up, "Subir (antes do anterior)", () => h.onAction("up")),
    btn("", ICON.down, "Descer (depois do próximo)", () => h.onAction("down")),
    btn("", ICON.dup, "Duplicar (Ctrl+D)", () => h.onAction("dup")),
    btn("", ICON.parent, "Selecionar o bloco de fora", () => h.onAction("parent")),
    wideBtn,
    btn("", ICON.del, "Apagar (Delete)", () => h.onAction("del")),
    lockTag,
    textGroup,
    sep(),
    btn("", ICON.more, "Mais opções no painel", () => h.onAction("more")),
  );
  const multiLayer = d.createElement("div");
  const guide = Object.assign(d.createElement("div"), { className: "ov-guide" });
  const guideH = Object.assign(d.createElement("div"), { className: "ov-guide-h" });
  const freeHint = Object.assign(d.createElement("div"), { className: "ov-free" });
  root.append(gridLayer, multiLayer, box, ...handles, bar, badge, drop, ghost, guide, guideH, freeHint, pop);
  d.body.appendChild(root);
  for (const el of [badge, drop, ghost, guide, guideH, freeHint]) el.style.display = "none";
  let extras: HTMLElement[] = [];

  let target: HTMLElement | null = null;
  let shownGrid: Element | null = null;

  /** Desenha as células da grade (tracejado); `on` destaca a célula de destino. */
  const drawGrid = (grid: Element | null, on?: GridCell) => {
    shownGrid = grid;
    gridLayer.replaceChildren();
    if (!grid) return;
    const { cols, rows } = gridTracks(grid, w);
    rows.forEach((r, ri) =>
      cols.forEach((c, ci) => {
        const cell = d.createElement("div");
        cell.className = "ov-cell";
        Object.assign(cell.style, { left: `${c.start}px`, top: `${r.start}px`, width: `${c.end - c.start}px`, height: `${r.end - r.start}px` });
        gridLayer.appendChild(cell);
        if (ri === rows.length - 1) cell.style.opacity = ".55";
        if (on && ci + 1 >= on.col && ci + 1 < on.col + on.colSpan && ri + 1 >= on.row && ri + 1 < on.row + on.rowSpan) cell.classList.add("on");
      }),
    );
  };
  const gridOf = (el: HTMLElement | null) => (el?.hasAttribute("data-grid") ? el : el?.parentElement?.hasAttribute("data-grid") ? el.parentElement : null);
  let raf = 0;
  let busy = false;

  const place = () => {
    raf = 0;
    if (!target || !target.isConnected) return hide();
    const r = target.getBoundingClientRect();
    Object.assign(box.style, { left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width + 4}px`, height: `${r.height + 4}px` });
    const [e, s, se, wh, nh] = handles;
    Object.assign(wh.style, { left: `${r.left}px`, top: `${r.top + r.height / 2}px` });
    Object.assign(nh.style, { left: `${r.left + r.width / 2}px`, top: `${r.top}px` });
    Object.assign(e.style, { left: `${r.right}px`, top: `${r.top + r.height / 2}px` });
    Object.assign(s.style, { left: `${r.left + r.width / 2}px`, top: `${r.bottom}px` });
    Object.assign(se.style, { left: `${r.right}px`, top: `${r.bottom}px` });
    const bw = bar.offsetWidth || 260;
    const top = r.top - 40 >= 4 ? r.top - 40 : Math.min(r.bottom + 8, w.innerHeight - 40);
    Object.assign(bar.style, { left: `${Math.max(4, Math.min(r.left, w.innerWidth - bw - 4))}px`, top: `${top}px` });
    if (!busy) drawGrid(gridOf(target));
    multiLayer.replaceChildren(
      ...extras.filter((x) => x.isConnected).map((x) => {
        const rr = x.getBoundingClientRect();
        const m = d.createElement("div");
        m.className = "ov-multi";
        Object.assign(m.style, { left: `${rr.left - 2}px`, top: `${rr.top - 2}px`, width: `${rr.width + 4}px`, height: `${rr.height + 4}px` });
        return m;
      }),
    );
  };
  const schedule = () => {
    if (!raf) raf = w.requestAnimationFrame(place);
  };
  // Acompanha animações e conteúdo que muda de tamanho
  let timer = 0;
  const loop = () => {
    w.clearInterval(timer);
    place();
    timer = w.setInterval(() => (target && !busy ? schedule() : null), 250);
  };
  w.addEventListener("scroll", schedule, true);
  w.addEventListener("resize", schedule);

  function show(el: HTMLElement) {
    target = el;
    label.textContent = h.label(el);
    root.style.display = "block";
    const isText = hasOwnText(el) && !el.querySelector("img,svg,section,div");
    const inGrid = Boolean(el.parentElement?.hasAttribute("data-grid"));
    // Dentro de grade: alças nos quatro lados (cresce para casas vizinhas); fora, só direita/baixo
    handles[1].style.display = isText && !inGrid ? "none" : "";
    const inFree = Boolean(freeCanvasOf(el));
    handles[3].style.display = inGrid || inFree ? "" : "none";
    handles[4].style.display = inGrid || inFree ? "" : "none";
    wideBtn.style.display = inGrid ? "" : "none";
    const locked = Boolean(el.closest("[data-de-lock]"));
    lockTag.style.display = locked ? "" : "none";
    handles.forEach((x) => locked && (x.style.display = "none"));
    grip.style.display = locked ? "none" : "";
    // Barra de texto: fonte, tamanho e estilo atuais
    const textual = hasOwnText(el) && !el.querySelector("img,svg");
    textGroup.style.display = textual && !locked ? "contents" : "none";
    pop.style.display = "none";
    if (textual) {
      const cs = w.getComputedStyle(el);
      const fam = cs.fontFamily.split(",")[0].replace(/["']/g, "").trim();
      const list = [...new Set([fam, ...h.fonts()])].filter(Boolean);
      fontSel.replaceChildren(...list.map((f) => Object.assign(d.createElement("option"), { value: f, textContent: f, selected: f === fam })));
      sizeLbl.textContent = String(Math.round(parseFloat(cs.fontSize)));
      boldB.classList.toggle("on", parseInt(cs.fontWeight, 10) >= 600);
      italB.classList.toggle("on", cs.fontStyle === "italic");
      undB.classList.toggle("on", cs.textDecorationLine.includes("underline"));
    }
    loop();
  }
  function setExtras(list: HTMLElement[]) {
    extras = list;
    schedule();
  }
  function hide() {
    target = null;
    extras = [];
    multiLayer.replaceChildren();
    pop.style.display = "none";
    drawGrid(null);
    w.clearInterval(timer);
    root.style.display = "none";
  }

  // ---------- Arrastar para mover ----------
  /** Depois de arrastar, o clique que o navegador dispara ao soltar é ignorado. */
  let swallowClick = false;
  d.addEventListener(
    "click",
    (e) => {
      if (!swallowClick) return;
      swallowClick = false;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );

  /**
   * Onde algo cai no ponto (x, y): célula de grade ou antes/depois de um item.
   * Desenha a linha azul ou a célula destacada. `dragged` = item sendo movido
   * (null quando vem do painel).
   */
  const dropAt = (x: number, y: number, dragged: HTMLElement | null, own: GridCell): DropTarget | null => {
    const x0 = x;
    const hit = d.elementFromPoint(x, y);
    const inside = (el: Element | null) => Boolean(dragged && el && (el === dragged || dragged.contains(el)));
    let cand = hit?.closest?.<HTMLElement>(`[${EDIT_ATTR}]`) ?? null;
    while (cand && inside(cand)) cand = cand.parentElement?.closest<HTMLElement>(`[${EDIT_ATTR}]`) ?? null;
    // Nunca soltar no meio de um texto (link, negrito, itálico…): sobe até um bloco de verdade
    while (cand && w.getComputedStyle(cand).display === "inline") cand = cand.parentElement?.closest<HTMLElement>(`[${EDIT_ATTR}]`) ?? null;
    // Tela livre: cai exatamente onde soltou
    const free = hit?.closest?.<HTMLElement>("[data-free]") ?? null;
    freeHint.style.display = "none";
    if (free && !inside(free) && w.getComputedStyle(free).display === "block") {
      const fr = free.getBoundingClientRect();
      drop.style.display = "none";
      if (shownGrid) drawGrid(null);
      Object.assign(freeHint.style, { display: "block", left: `${fr.left}px`, top: `${fr.top}px`, width: `${fr.width}px`, height: `${fr.height}px` });
      const x = Math.max(0, Math.min(95, ((x0 - fr.left - free.clientLeft) / free.clientWidth) * 100));
      return { kind: "free", free: free.getAttribute(EDIT_ATTR) ?? "", x: +x.toFixed(2), y: Math.max(0, Math.round(y - fr.top - free.clientTop)) };
    }
    // Dentro de uma grade, soltar vai para uma célula (mesmo sobre o conteúdo de um cartão)
    const grid = hit?.closest?.<HTMLElement>("[data-grid]") ?? null;
    if (grid && !inside(grid)) {
      const { cols, rows } = gridTracks(grid, w);
      const colSpan = Math.min(own.colSpan, cols.length);
      const col = Math.min(indexAt(cols, x) + 1, cols.length - colSpan + 1);
      const row = indexAt(rows, y) + 1;
      const cell = { col, row, colSpan, rowSpan: own.rowSpan };
      drop.style.display = "none";
      drawGrid(grid, cell);
      return { kind: "grid", grid: grid.getAttribute(EDIT_ATTR) ?? "", cell };
    }
    if (shownGrid) drawGrid(null);
    if (!cand || (dragged && cand.contains(dragged))) {
      drop.style.display = "none";
      return null;
    }
    const r = cand.getBoundingClientRect();
    const row = rowLayout(cand.parentElement, w);
    const after = row ? x > r.left + r.width / 2 : y > r.top + r.height / 2;
    Object.assign(
      drop.style,
      row
        ? { left: `${(after ? r.right : r.left) - 2}px`, top: `${r.top}px`, width: "4px", height: `${r.height}px` }
        : { left: `${r.left}px`, top: `${(after ? r.bottom : r.top) - 2}px`, width: `${r.width}px`, height: "4px" },
    );
    drop.style.display = "block";
    return { kind: "flow", id: cand.getAttribute(EDIT_ATTR) ?? "", where: after ? "after" : "before" };
  };

  // Arrastar do painel (Elementos / Uploads) para dentro da página
  let extTimer = 0;
  d.addEventListener("dragover", (e) => {
    if (!e.dataTransfer?.types.includes(EXTERNAL_DRAG) || !h.editing()) return;
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
    root.style.display = "block";
    w.clearInterval(extTimer);
    const edge = e.clientY < 50 ? -14 : e.clientY > w.innerHeight - 50 ? 14 : 0;
    if (edge) extTimer = w.setInterval(() => w.scrollBy(0, edge), 16);
    dropAt(e.clientX, e.clientY, null, { col: 1, row: 1, colSpan: 1, rowSpan: 1 });
  });
  const endExternal = () => {
    w.clearInterval(extTimer);
    drop.style.display = "none";
    freeHint.style.display = "none";
    drawGrid(null);
    if (!target) root.style.display = "none";
  };
  d.addEventListener("dragleave", (e) => {
    if (!e.relatedTarget) endExternal();
  });
  d.addEventListener("drop", (e) => {
    const payload = e.dataTransfer?.getData(EXTERNAL_DRAG);
    if (!payload) return;
    e.preventDefault();
    const t = dropAt(e.clientX, e.clientY, null, { col: 1, row: 1, colSpan: 1, rowSpan: 1 });
    const hit = d.elementFromPoint(e.clientX, e.clientY);
    const img = hit?.tagName === "IMG" ? hit : (hit?.closest?.("[data-de]")?.querySelector(":scope > img") ?? null);
    endExternal();
    h.onExternalDrop(payload, t, img?.getAttribute(EDIT_ATTR) ?? null);
  });

  /**
   * Arrastar dentro de uma tela livre: o item segue o mouse e fica onde soltar,
   * com guias rosa encaixando nas bordas e no centro da tela e dos outros itens.
   * Alt solta sem encaixe. Levar para fora da tela volta ao arrastar normal.
   */
  const freeDrag = (el: HTMLElement, canvas: HTMLElement, sx: number, sy: number) => {
    busy = true;
    d.getSelection()?.removeAllRanges();
    d.documentElement.style.setProperty("user-select", "none");
    const id = el.getAttribute(EDIT_ATTR) ?? "";
    const orig = { left: el.style.left, top: el.style.top };
    const l0 = el.offsetLeft;
    const t0 = el.offsetTop;
    const ew = el.offsetWidth;
    const eh = el.offsetHeight;
    const cw = canvas.clientWidth;
    const ch = canvas.clientHeight;
    const sib = (Array.from(canvas.children) as HTMLElement[]).filter((c) => c !== el && c.hasAttribute(EDIT_ATTR) && c.offsetParent);
    const xs = [0, cw / 2, cw, ...sib.flatMap((c) => [c.offsetLeft, c.offsetLeft + c.offsetWidth / 2, c.offsetLeft + c.offsetWidth])];
    const ys = [0, ch / 2, ...sib.flatMap((c) => [c.offsetTop, c.offsetTop + c.offsetHeight / 2, c.offsetTop + c.offsetHeight])];
    const scroll0 = w.scrollY;
    bar.style.display = "none";
    handles.forEach((x) => (x.style.display = "none"));
    badge.style.display = "block";
    let pos = { x: l0, y: t0 };
    let out = false;
    let flow: DropTarget | null = null;
    let scrollTimer = 0;
    const snap = (v: number, size: number, lines: number[]) => {
      let best: { d: number; v: number; line: number } | null = null;
      for (const [k, off] of [[0, 0], [1, size / 2], [2, size]] as const) {
        void k;
        for (const line of lines) {
          const dd = Math.abs(v + off - line);
          if (dd <= 6 && (!best || dd < best.d)) best = { d: dd, v: line - off, line };
        }
      }
      return best;
    };
    const move = (e: PointerEvent) => {
      w.clearInterval(scrollTimer);
      const edge = e.clientY < 40 ? -12 : e.clientY > w.innerHeight - 40 ? 12 : 0;
      if (edge) scrollTimer = w.setInterval(() => w.scrollBy(0, edge), 16);
      const cr = canvas.getBoundingClientRect();
      const away = e.clientX < cr.left - 40 || e.clientX > cr.right + 40 || e.clientY < cr.top - 40 || e.clientY > cr.bottom + 60;
      if (away) {
        // Fora da tela livre: volta para o lugar e mostra onde cai no resto da página
        if (!out) {
          out = true;
          el.style.left = orig.left;
          el.style.top = orig.top;
          el.setAttribute("data-de-dragging", "");
          guide.style.display = guideH.style.display = "none";
          badge.style.display = "none";
          ghost.style.display = "block";
          ghost.textContent = `Movendo: ${h.label(el)}`;
        }
        Object.assign(ghost.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
        flow = dropAt(e.clientX, e.clientY, el, placement(el));
        if (flow?.kind === "free" && flow.free === canvas.getAttribute(EDIT_ATTR)) flow = null;
        return;
      }
      if (out) {
        out = false;
        flow = null;
        el.removeAttribute("data-de-dragging");
        ghost.style.display = "none";
        drop.style.display = "none";
        freeHint.style.display = "none";
        drawGrid(null);
        badge.style.display = "block";
      }
      let x = l0 + e.clientX - sx;
      let y = t0 + e.clientY - sy + (w.scrollY - scroll0);
      guide.style.display = guideH.style.display = "none";
      if (!e.altKey) {
        const bx = snap(x, ew, xs);
        const by = snap(y, eh, ys);
        if (bx) {
          x = bx.v;
          Object.assign(guide.style, { display: "block", left: `${cr.left + canvas.clientLeft + bx.line}px`, top: `${cr.top}px`, height: `${cr.height}px` });
        }
        if (by) {
          y = by.v;
          Object.assign(guideH.style, { display: "block", top: `${cr.top + canvas.clientTop + by.line}px`, left: `${cr.left}px`, width: `${cr.width}px` });
        }
      }
      x = Math.round(Math.max(-ew + 24, Math.min(cw - 24, x)));
      y = Math.round(Math.max(0, y));
      pos = { x, y };
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      badge.textContent = `x ${Math.round((x / cw) * 100)}% · y ${y}px${e.altKey ? "" : " · Alt solta sem encaixe"}`;
      Object.assign(badge.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
      place();
    };
    const up = () => {
      w.clearInterval(scrollTimer);
      d.removeEventListener("pointermove", move, true);
      d.removeEventListener("pointerup", up, true);
      d.removeEventListener("pointercancel", up, true);
      d.documentElement.style.removeProperty("user-select");
      el.removeAttribute("data-de-dragging");
      for (const x of [guide, guideH, badge, ghost, drop, freeHint]) x.style.display = "none";
      drawGrid(null);
      bar.style.display = "";
      handles.forEach((x) => (x.style.display = ""));
      busy = false;
      if (out) {
        if (flow?.kind === "grid") h.onGridDrop(id, flow.grid, flow.cell);
        else if (flow?.kind === "flow") h.onMove(id, flow.id, flow.where);
        else if (flow?.kind === "free") h.onFreeDrop(id, flow.free, flow.x, flow.y);
      } else if (pos.x !== l0 || pos.y !== t0) {
        // Grava em % da largura (acompanha telas de outros tamanhos) e cresce a tela se passou do fim
        h.onResize(id, { left: `${+((pos.x / cw) * 100).toFixed(2)}%`, top: `${pos.y}px` });
        const need = pos.y + eh + 24;
        const cid = canvas.getAttribute(EDIT_ATTR);
        if (cid && need > ch) h.onResize(cid, { "min-height": `${need}px` });
      }
      if (target) show(target);
    };
    d.addEventListener("pointermove", move, true);
    d.addEventListener("pointerup", up, true);
    d.addEventListener("pointercancel", up, true);
  };

  const beginDrag = (dragged: HTMLElement, sx = 0, sy = 0) => {
    if (dragged.closest("[data-de-lock]")) return;
    const canvas = freeCanvasOf(dragged);
    if (canvas) return freeDrag(dragged, canvas, sx, sy);
    busy = true;
    d.getSelection()?.removeAllRanges();
    d.documentElement.style.setProperty("user-select", "none");
    const dragId = dragged.getAttribute(EDIT_ATTR) ?? "";
    dragged.setAttribute("data-de-dragging", "");
    bar.style.display = "none";
    box.style.display = "none";
    handles.forEach((x) => (x.style.display = "none"));
    ghost.textContent = `Movendo: ${h.label(dragged)}`;
    ghost.style.display = "block";
    let drop_: { id: string; where: "before" | "after" } | null = null;
    let gridDrop: { grid: string; cell: GridCell } | null = null;
    let freeDrop: { free: string; x: number; y: number } | null = null;
    const own = placement(dragged);
    let scrollTimer = 0;

    const move = (e: PointerEvent) => {
      Object.assign(ghost.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
      // Rola a página quando chega perto da borda
      w.clearInterval(scrollTimer);
      const edge = e.clientY < 50 ? -14 : e.clientY > w.innerHeight - 50 ? 14 : 0;
      if (edge) scrollTimer = w.setInterval(() => w.scrollBy(0, edge), 16);

      const t = dropAt(e.clientX, e.clientY, dragged, own);
      gridDrop = t?.kind === "grid" ? { grid: t.grid, cell: t.cell } : null;
      drop_ = t?.kind === "flow" ? { id: t.id, where: t.where } : null;
      freeDrop = t?.kind === "free" ? { free: t.free, x: t.x, y: t.y } : null;
      ghost.textContent = t?.kind === "grid" ? `${h.label(dragged)} → coluna ${t.cell.col}, linha ${t.cell.row}` : `Movendo: ${h.label(dragged)}`;
    };
    const up = () => {
      w.clearInterval(scrollTimer);
      d.removeEventListener("pointermove", move, true);
      d.removeEventListener("pointerup", up, true);
      d.removeEventListener("pointercancel", up, true);
      d.documentElement.style.removeProperty("user-select");
      dragged.removeAttribute("data-de-dragging");
      drop.style.display = "none";
      ghost.style.display = "none";
      bar.style.display = "";
      box.style.display = "";
      handles.forEach((x) => (x.style.display = ""));
      busy = false;
      drawGrid(null);
      freeHint.style.display = "none";
      if (freeDrop && freeDrop.free && dragId) h.onFreeDrop(dragId, freeDrop.free, freeDrop.x, freeDrop.y);
      else if (gridDrop && gridDrop.grid && dragId) h.onGridDrop(dragId, gridDrop.grid, gridDrop.cell);
      else if (drop_ && drop_.id && dragId) h.onMove(dragId, drop_.id, drop_.where);
      if (target) show(target);
    };
    d.addEventListener("pointermove", move, true);
    d.addEventListener("pointerup", up, true);
    d.addEventListener("pointercancel", up, true);
  };

  // Pela alça ⠿ (funciona também no toque)
  grip.addEventListener("pointerdown", (ev) => {
    if (!target) return;
    ev.preventDefault();
    ev.stopPropagation();
    grip.setPointerCapture(ev.pointerId);
    beginDrag(target, ev.clientX, ev.clientY);
  });

  // Imagens e links têm arrasto nativo do navegador: no modo Editar quem arrasta é o editor
  d.addEventListener("dragstart", (e) => {
    if (h.editing() && !(e.target as Element).closest?.("[contenteditable=true]")) e.preventDefault();
  });

  // Direto pelo item: apertar e arrastar (mouse/caneta). Clique sem arrastar só seleciona.
  d.addEventListener(
    "pointerdown",
    (ev) => {
      if (ev.button !== 0 || ev.pointerType === "touch" || !h.editing() || busy) return;
      const t = ev.target as Element;
      if (t.closest?.(`#${OVERLAY_ID},[contenteditable=true],input,textarea,select`)) return;
      const hit = t.closest?.<HTMLElement>(`[${EDIT_ATTR}]`);
      if (!hit) return;
      // Agarrou algo de dentro do item selecionado: move o selecionado (como no Canva).
      // Sem seleção ali: move o bloco inteiro (cartão, coluna, imagem com moldura).
      // Dentro de uma tela livre: sempre o item solto (mesmo com a seção inteira selecionada)
      let fu: HTMLElement | null = null;
      for (let cur: HTMLElement | null = hit; cur && cur.parentElement; cur = cur.parentElement)
        if (cur.parentElement.hasAttribute("data-free") && cur.hasAttribute(EDIT_ATTR) && freeCanvasOf(cur)) {
          fu = cur;
          break;
        }
      const dragged = fu ?? (target && target.contains(hit) ? target : movableUnit(hit));
      const x0 = ev.clientX;
      const y0 = ev.clientY;
      const watch = (e: PointerEvent) => {
        if (Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
        stop();
        swallowClick = true;
        // Soltou longe de onde apertou: o navegador não manda clique; não engole o próximo clique de verdade
        d.addEventListener("pointerup", () => w.setTimeout(() => (swallowClick = false), 0), { once: true, capture: true });
        if (dragged !== target) h.onPick(dragged);
        beginDrag(dragged, x0, y0);
      };
      const stop = () => {
        d.removeEventListener("pointermove", watch, true);
        d.removeEventListener("pointerup", stop, true);
      };
      d.addEventListener("pointermove", watch, true);
      d.addEventListener("pointerup", stop, true);
    },
    true,
  );

  // ---------- Alças de tamanho ----------
  handles.forEach((hd) =>
    hd.addEventListener("pointerdown", (ev) => {
      if (!target || target.closest("[data-de-lock]")) return;
      ev.preventDefault();
      ev.stopPropagation();
      hd.setPointerCapture(ev.pointerId);
      busy = true;
      const el = target;
      const kind = hd.dataset.h as "e" | "s" | "se" | "w" | "n";
      const r0 = el.getBoundingClientRect();
      const parent = el.parentElement;
      const pcs = parent ? w.getComputedStyle(parent) : null;
      const parentW = parent ? parent.clientWidth - parseFloat(pcs!.paddingLeft) - parseFloat(pcs!.paddingRight) : r0.width;
      const isImg = el.tagName === "IMG";
      const isText = !isImg && hasOwnText(el) && !el.querySelector("img,svg");
      const fs0 = parseFloat(w.getComputedStyle(el).fontSize) || 16;
      const x0 = ev.clientX;
      const y0 = ev.clientY;
      let props: StyleProps = {};
      bar.style.display = "none";
      badge.style.display = "block";
      const inGrid = Boolean(parent?.hasAttribute("data-grid"));
      const freeC = freeCanvasOf(el);
      const fl0 = el.offsetLeft;
      const ft0 = el.offsetTop;
      const tracks = inGrid ? gridTracks(parent!, w) : null;
      const startCol = tracks ? indexAt(tracks.cols, r0.left + 2) + 1 : 1;
      const startRow = tracks ? indexAt(tracks.rows, r0.top + 2) + 1 : 1;
      const endCol = tracks ? indexAt(tracks.cols, r0.right - 2) + 1 : 1;
      const endRow = tracks ? indexAt(tracks.rows, r0.bottom - 2) + 1 : 1;

      const move = (e: PointerEvent) => {
        const dx = e.clientX - x0;
        const dy = e.clientY - y0;
        props = {};
        let info = "";
        // Dentro de uma grade: as alças encaixam nas colunas e linhas
        if (tracks) {
          let col = startCol;
          let row = startRow;
          let cs = endCol - startCol + 1;
          let rs = endRow - startRow + 1;
          if (kind === "e" || kind === "se") cs = Math.max(1, indexAt(tracks.cols, r0.right + dx) + 2 - startCol);
          if (kind === "s" || kind === "se") rs = Math.max(1, indexAt(tracks.rows, r0.bottom + dy) + 2 - startRow);
          if (kind === "w") {
            col = Math.max(1, Math.min(endCol, indexAt(tracks.cols, r0.left + dx) + 1));
            cs = endCol - col + 1;
          }
          if (kind === "n") {
            row = Math.max(1, Math.min(endRow, indexAt(tracks.rows, r0.top + dy) + 1));
            rs = endRow - row + 1;
          }
          cs = Math.min(cs, tracks.cols.length - col + 1);
          props["grid-column"] = `${col} / span ${cs}`;
          props["grid-row"] = `${row} / span ${rs}`;
          el.style.setProperty("grid-column", props["grid-column"]);
          el.style.setProperty("grid-row", props["grid-row"]);
          drawGrid(parent, { col, row, colSpan: cs, rowSpan: rs });
          badge.textContent = `${cs} coluna${cs > 1 ? "s" : ""} × ${rs} linha${rs > 1 ? "s" : ""}`;
          Object.assign(badge.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
          place();
          return;
        }
        // Tela livre: alça esquerda e de cima mexem a posição junto
        if (freeC && (kind === "w" || kind === "n")) {
          const cw = freeC.clientWidth;
          if (kind === "w") {
            const nw = Math.max(24, r0.width - dx);
            const nl = fl0 + (r0.width - nw);
            props.left = `${+((nl / cw) * 100).toFixed(2)}%`;
            props.width = `${+((nw / cw) * 100).toFixed(2)}%`;
            info = `${Math.round((nw / cw) * 100)}% da largura`;
          } else {
            const nh = Math.max(16, Math.round(r0.height - dy));
            props.top = `${ft0 + (r0.height - nh)}px`;
            props[isImg ? "height" : "min-height"] = `${nh}px`;
            info = `${nh}px de altura`;
          }
          for (const [k, v] of Object.entries(props)) if (v) el.style.setProperty(k, v);
          badge.textContent = info;
          Object.assign(badge.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
          place();
          return;
        }
        const setW = () => {
          const baseW = freeC ? freeC.clientWidth : parentW;
          let pct = Math.round((Math.max(24, Math.min(baseW, r0.width + dx)) / baseW) * 100);
          // Guias: encaixa em ¼, ⅓, ½, ⅔, ¾ e inteira quando chega perto
          const stops: [number, string][] = [[25, "¼"], [33.33, "⅓"], [50, "½"], [66.67, "⅔"], [75, "¾"], [100, "inteira"]];
          const near = stops.find(([v]) => Math.abs(pct - v) <= 2);
          if (near) pct = near[0];
          props.width = `${+pct.toFixed(2)}%`;
          props["max-width"] = "100%";
          info = near ? `${near[1]} da largura · encaixado` : `${pct}% da largura`;
          if (parent && near) {
            const pr = parent.getBoundingClientRect();
            const x = freeC ? pr.left + freeC.clientLeft + fl0 + (baseW * pct) / 100 : pr.left + parseFloat(pcs!.paddingLeft) + (parentW * pct) / 100;
            Object.assign(guide.style, { display: "block", left: `${x}px`, top: `${pr.top}px`, height: `${pr.height}px` });
          } else guide.style.display = "none";
        };
        if (kind === "e") setW();
        else if (kind === "s") {
          const hpx = Math.max(16, Math.round(r0.height + dy));
          if (isImg) {
            props.height = `${hpx}px`;
            props["object-fit"] = "cover";
          } else props["min-height"] = `${hpx}px`;
          info = `${hpx}px de altura`;
        } else if (isText) {
          const fs = Math.max(8, Math.min(220, Math.round(fs0 * ((r0.width + dx) / r0.width))));
          props["font-size"] = `${fs}px`;
          info = `letra ${fs}px`;
        } else {
          setW();
          if (isImg) props.height = "auto";
          else {
            const hpx = Math.max(16, Math.round(r0.height + dy));
            props["min-height"] = `${hpx}px`;
            info += ` · ${hpx}px`;
          }
        }
        for (const [k, v] of Object.entries(props)) if (v) el.style.setProperty(k, v);
        badge.textContent = info;
        Object.assign(badge.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
        place();
      };
      const up = () => {
        hd.removeEventListener("pointermove", move);
        hd.removeEventListener("pointerup", up);
        hd.removeEventListener("pointercancel", up);
        badge.style.display = "none";
        guide.style.display = "none";
        bar.style.display = "";
        busy = false;
        const id = el.getAttribute(EDIT_ATTR);
        if (id && Object.keys(props).length) h.onResize(id, props);
        schedule();
      };
      hd.addEventListener("pointermove", move);
      hd.addEventListener("pointerup", up);
      hd.addEventListener("pointercancel", up);
    }),
  );

  // ---------- Atalhos de teclado (a prévia tem o foco) ----------
  d.addEventListener("keydown", (e) => {
    const editing = (e.target as Element)?.closest?.("[contenteditable=true],input,textarea,select");
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key.toLowerCase() === "z" && !editing) {
      e.preventDefault();
      h.onAction(e.shiftKey ? "redo" : "undo");
      return;
    }
    if (!target || editing) return;
    if (e.key === "Delete" || e.key === "Backspace") {
      e.preventDefault();
      h.onAction("del");
    } else if (mod && e.altKey && e.key.toLowerCase() === "c") {
      e.preventDefault();
      h.onAction("copystyle");
    } else if (mod && e.altKey && e.key.toLowerCase() === "v") {
      e.preventDefault();
      h.onAction("pastestyle");
    } else if (mod && e.key.toLowerCase() === "d") {
      e.preventDefault();
      h.onAction("dup");
    } else if (e.key === "Escape") {
      h.onAction("esc");
    } else if (e.key.startsWith("Arrow") && freeCanvasOf(target) && !target.closest("[data-de-lock]")) {
      // Setas empurram o item solto (Shift = 10px)
      e.preventDefault();
      const el = target;
      const cw = freeCanvasOf(el)!.clientWidth;
      const step = e.shiftKey ? 10 : 1;
      const x = el.offsetLeft + (e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0);
      const y = Math.max(0, el.offsetTop + (e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0));
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      place();
      w.clearTimeout(nudgeTimer);
      nudgeTimer = w.setTimeout(() => {
        const id = el.getAttribute(EDIT_ATTR);
        if (id) h.onResize(id, { left: `${+((el.offsetLeft / cw) * 100).toFixed(2)}%`, top: `${el.offsetTop}px` });
      }, 400);
    }
  });
  let nudgeTimer = 0;

  hide();
  return { show, hide, setExtras, refresh: schedule, current: () => target };
}

export type Overlay = ReturnType<typeof createOverlay>;
