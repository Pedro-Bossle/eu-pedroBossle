import { EDIT_ATTR, hasOwnText } from "./templateDoc";

/** Conteúdo de um elemento editado na prévia, sem as marcas do editor. */
export function cleanInnerHtml(el: HTMLElement): string {
  const clone = el.cloneNode(true) as HTMLElement;
  [clone, ...Array.from(clone.querySelectorAll("*"))].forEach((n) => {
    n.removeAttribute("data-de-hover");
    n.removeAttribute("data-de-sel");
    n.removeAttribute("contenteditable");
  });
  return clone.innerHTML;
}

export function markSelected(d: Document | null, el: Element | null) {
  d?.querySelectorAll("[data-de-sel]").forEach((x) => x.removeAttribute("data-de-sel"));
  el?.setAttribute("data-de-sel", "");
}

/**
 * Liga a prévia de um modelo: realce ao passar o mouse, clique seleciona,
 * texto vira editável no lugar e os links não navegam no modo edição.
 */
export function wireFrame(
  d: Document,
  opts: {
    editing: () => boolean;
    onSelect: (el: HTMLElement) => void;
    onInput: (el: HTMLElement) => void;
    onCommit: (el: HTMLElement) => void;
  },
) {
  const editable = (t: EventTarget | null) =>
    t && typeof (t as Element).closest === "function" ? (t as Element).closest<HTMLElement>(`[${EDIT_ATTR}]`) : null;
  const clearHover = () => d.querySelectorAll("[data-de-hover]").forEach((x) => x.removeAttribute("data-de-hover"));

  d.addEventListener("mouseover", (e) => {
    if (!opts.editing()) return;
    clearHover();
    editable(e.target)?.setAttribute("data-de-hover", "");
  });
  d.addEventListener("mouseleave", clearHover);
  d.addEventListener(
    "click",
    (e) => {
      if (!opts.editing()) return;
      if ((e.target as Element).closest?.("[contenteditable=true]")) return; // posiciona o cursor no texto em edição
      e.preventDefault();
      e.stopPropagation();
      const el = editable(e.target);
      if (!el) return;
      markSelected(d, el);
      opts.onSelect(el);
      if (hasOwnText(el)) {
        el.setAttribute("contenteditable", "true");
        el.focus();
      }
    },
    true,
  );
  d.addEventListener("submit", (e) => opts.editing() && e.preventDefault(), true);
  d.addEventListener("input", (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>("[contenteditable=true]");
    if (el) opts.onInput(el);
  });
  d.addEventListener("paste", (e) => {
    if (!(e.target as Element).closest?.("[contenteditable=true]")) return;
    e.preventDefault();
    d.execCommand("insertText", false, e.clipboardData?.getData("text/plain") ?? "");
  });
  d.addEventListener("focusout", (e) => {
    const el = e.target as HTMLElement;
    if (el.getAttribute?.("contenteditable") !== "true") return;
    el.removeAttribute("contenteditable");
    opts.onCommit(el);
  });
  d.addEventListener("keydown", (e) => {
    const el = (e.target as Element).closest?.<HTMLElement>("[contenteditable=true]");
    if (el && e.key === "Escape") el.blur();
  });
}

export function clearEditorMarks(d: Document | null, all: boolean) {
  d?.querySelectorAll("[data-de-hover]").forEach((el) => el.removeAttribute("data-de-hover"));
  if (all) d?.querySelectorAll("[data-de-sel]").forEach((el) => el.removeAttribute("data-de-sel"));
}

/** Conteúdo vindo de outra janela: tira scripts, eventos on* e links javascript:. */
export function safeFragmentHtml(doc: Document, html: string): string {
  const tpl = doc.createElement("template");
  tpl.innerHTML = html;
  tpl.content.querySelectorAll("script,iframe,object,embed").forEach((n) => n.remove());
  tpl.content.querySelectorAll("*").forEach((el) => {
    for (const a of Array.from(el.attributes)) {
      if (/^on/i.test(a.name) || (/^(href|src|xlink:href|action|formaction)$/i.test(a.name) && /^\s*javascript:/i.test(a.value))) el.removeAttribute(a.name);
    }
  });
  return tpl.innerHTML;
}
