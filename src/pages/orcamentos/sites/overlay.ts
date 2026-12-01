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
export type OverlayAction = "up" | "down" | "dup" | "del" | "parent" | "more" | "esc" | "undo" | "redo";

export type OverlayHandlers = {
  onMove: (dragId: string, targetId: string, where: "before" | "after") => void;
  onResize: (id: string, props: StyleProps) => void;
  onAction: (action: OverlayAction) => void;
  label: (el: HTMLElement) => string;
};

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
#${OVERLAY_ID} .ov-badge{position:absolute;padding:4px 8px;border-radius:6px;background:#2f8f6a;color:#fff;white-space:nowrap}
#${OVERLAY_ID} .ov-drop{position:absolute;background:#2f6fed;border-radius:3px;box-shadow:0 0 0 3px rgba(47,111,237,.25)}
#${OVERLAY_ID} .ov-ghost{position:absolute;padding:6px 10px;border-radius:8px;background:#2f6fed;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.25)}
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
  const handles = (["e", "s", "se"] as const).map((k) => {
    const el = d.createElement("div");
    el.className = "ov-h";
    el.dataset.h = k;
    el.title = k === "e" ? "Arraste para mudar a largura" : k === "s" ? "Arraste para mudar a altura" : "Arraste para mudar o tamanho";
    return el;
  });

  const btn = (cls: string, text: string, title: string, run?: () => void) => {
    const b = d.createElement("button");
    b.type = "button";
    b.className = cls;
    b.textContent = text;
    b.title = title;
    if (run) b.addEventListener("click", (e) => (e.preventDefault(), e.stopPropagation(), run()));
    return b;
  };
  const grip = btn("ov-grip", "⠿", "Arraste para mover");
  const label = d.createElement("span");
  label.className = "ov-label";
  const sep = () => Object.assign(d.createElement("span"), { className: "ov-sep" });
  bar.append(
    grip,
    label,
    sep(),
    btn("", ICON.up, "Subir (antes do anterior)", () => h.onAction("up")),
    btn("", ICON.down, "Descer (depois do próximo)", () => h.onAction("down")),
    btn("", ICON.dup, "Duplicar (Ctrl+D)", () => h.onAction("dup")),
    btn("", ICON.parent, "Selecionar o bloco de fora", () => h.onAction("parent")),
    btn("", ICON.del, "Apagar (Delete)", () => h.onAction("del")),
    sep(),
    btn("", ICON.more, "Mais opções no painel", () => h.onAction("more")),
  );
  root.append(box, ...handles, bar, badge, drop, ghost);
  d.body.appendChild(root);
  for (const el of [badge, drop, ghost]) el.style.display = "none";

  let target: HTMLElement | null = null;
  let raf = 0;
  let busy = false;

  const place = () => {
    raf = 0;
    if (!target || !target.isConnected) return hide();
    const r = target.getBoundingClientRect();
    Object.assign(box.style, { left: `${r.left - 2}px`, top: `${r.top - 2}px`, width: `${r.width + 4}px`, height: `${r.height + 4}px` });
    const [e, s, se] = handles;
    Object.assign(e.style, { left: `${r.right}px`, top: `${r.top + r.height / 2}px` });
    Object.assign(s.style, { left: `${r.left + r.width / 2}px`, top: `${r.bottom}px` });
    Object.assign(se.style, { left: `${r.right}px`, top: `${r.bottom}px` });
    const bw = bar.offsetWidth || 260;
    const top = r.top - 40 >= 4 ? r.top - 40 : Math.min(r.bottom + 8, w.innerHeight - 40);
    Object.assign(bar.style, { left: `${Math.max(4, Math.min(r.left, w.innerWidth - bw - 4))}px`, top: `${top}px` });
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
    handles[1].style.display = isText ? "none" : "";
    loop();
  }
  function hide() {
    target = null;
    w.clearInterval(timer);
    root.style.display = "none";
  }

  // ---------- Arrastar para mover ----------
  grip.addEventListener("pointerdown", (ev) => {
    if (!target) return;
    ev.preventDefault();
    ev.stopPropagation();
    grip.setPointerCapture(ev.pointerId);
    busy = true;
    const dragged = target;
    const dragId = dragged.getAttribute(EDIT_ATTR) ?? "";
    dragged.setAttribute("data-de-dragging", "");
    bar.style.display = "none";
    box.style.display = "none";
    handles.forEach((x) => (x.style.display = "none"));
    ghost.textContent = `Movendo: ${h.label(dragged)}`;
    ghost.style.display = "block";
    let drop_: { id: string; where: "before" | "after" } | null = null;
    let scrollTimer = 0;

    const move = (e: PointerEvent) => {
      Object.assign(ghost.style, { left: `${e.clientX + 14}px`, top: `${e.clientY + 14}px` });
      // Rola a página quando chega perto da borda
      w.clearInterval(scrollTimer);
      const edge = e.clientY < 50 ? -14 : e.clientY > w.innerHeight - 50 ? 14 : 0;
      if (edge) scrollTimer = w.setInterval(() => w.scrollBy(0, edge), 16);

      const hit = d.elementFromPoint(e.clientX, e.clientY);
      let cand = hit?.closest?.<HTMLElement>(`[${EDIT_ATTR}]`) ?? null;
      while (cand && (cand === dragged || dragged.contains(cand))) cand = cand.parentElement?.closest<HTMLElement>(`[${EDIT_ATTR}]`) ?? null;
      if (!cand || cand.contains(dragged)) {
        drop_ = null;
        drop.style.display = "none";
        return;
      }
      const r = cand.getBoundingClientRect();
      const row = rowLayout(cand.parentElement, w);
      const after = row ? e.clientX > r.left + r.width / 2 : e.clientY > r.top + r.height / 2;
      drop_ = { id: cand.getAttribute(EDIT_ATTR) ?? "", where: after ? "after" : "before" };
      Object.assign(
        drop.style,
        row
          ? { left: `${(after ? r.right : r.left) - 2}px`, top: `${r.top}px`, width: "4px", height: `${r.height}px` }
          : { left: `${r.left}px`, top: `${(after ? r.bottom : r.top) - 2}px`, width: `${r.width}px`, height: "4px" },
      );
      drop.style.display = "block";
    };
    const up = () => {
      w.clearInterval(scrollTimer);
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", up);
      grip.removeEventListener("pointercancel", up);
      dragged.removeAttribute("data-de-dragging");
      drop.style.display = "none";
      ghost.style.display = "none";
      bar.style.display = "";
      box.style.display = "";
      handles.forEach((x) => (x.style.display = ""));
      busy = false;
      if (drop_ && drop_.id && dragId) h.onMove(dragId, drop_.id, drop_.where);
      if (target) show(target);
    };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up);
    grip.addEventListener("pointercancel", up);
  });

  // ---------- Alças de tamanho ----------
  handles.forEach((hd) =>
    hd.addEventListener("pointerdown", (ev) => {
      if (!target) return;
      ev.preventDefault();
      ev.stopPropagation();
      hd.setPointerCapture(ev.pointerId);
      busy = true;
      const el = target;
      const kind = hd.dataset.h as "e" | "s" | "se";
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

      const move = (e: PointerEvent) => {
        const dx = e.clientX - x0;
        const dy = e.clientY - y0;
        props = {};
        let info = "";
        const setW = () => {
          const pct = Math.round((Math.max(24, Math.min(parentW, r0.width + dx)) / parentW) * 100);
          props.width = `${pct}%`;
          props["max-width"] = "100%";
          info = `${pct}% da largura`;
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
    } else if (mod && e.key.toLowerCase() === "d") {
      e.preventDefault();
      h.onAction("dup");
    } else if (e.key === "Escape") {
      h.onAction("esc");
    }
  });

  hide();
  return { show, hide, refresh: schedule, current: () => target };
}

export type Overlay = ReturnType<typeof createOverlay>;
