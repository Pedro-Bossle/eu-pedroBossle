import { EDIT_ATTR } from "../templateDoc";

export type LayerNode = { id: string; name: string; hidden: boolean; locked: boolean; children: LayerNode[] };
export type OutlineItem = { id: string; kind: string; title: string; hidden: boolean; locked: boolean; children: LayerNode[] };

const LAYER_TAG: Record<string, string> = {
  h1: "Título", h2: "Título", h3: "Subtítulo", h4: "Subtítulo", p: "Parágrafo", a: "Link", button: "Botão", img: "Imagem", svg: "Ícone",
  ul: "Lista", ol: "Lista", li: "Item da lista", form: "Formulário", input: "Campo", textarea: "Campo", label: "Rótulo", nav: "Menu",
  span: "Texto", strong: "Destaque", em: "Itálico", blockquote: "Citação", article: "Cartão", figure: "Figura", iframe: "Vídeo/mapa",
  section: "Seção", header: "Cabeçalho", footer: "Rodapé", div: "Bloco", hr: "Linha", details: "Pergunta", summary: "Pergunta",
};

/** Nome de uma camada: o que você deu, ou o tipo + começo do texto. */
function layerName(el: Element): string {
  const own = el.getAttribute("data-name");
  if (own) return own;
  const tag = el.tagName.toLowerCase();
  let kind = LAYER_TAG[tag] ?? tag;
  const cls = el.getAttribute("class") ?? "";
  if (/\bb-btn\b/.test(cls)) kind = "Botão";
  else if (/\bb-card\b/.test(cls)) kind = "Cartão";
  else if (el.hasAttribute("data-grid")) kind = "Grade";
  const text = tag === "img" ? (el.getAttribute("alt") ?? "") : (el.textContent ?? "").replace(/\s+/g, " ").trim();
  return text ? `${kind}: ${text.slice(0, 28)}` : kind;
}

const SKIP = ["SCRIPT", "STYLE", "LINK", "TEMPLATE", "NOSCRIPT", "BR"];
function layersOf(el: Element, depth: number): LayerNode[] {
  if (depth > 5) return [];
  return Array.from(el.children)
    .filter((c) => c.hasAttribute(EDIT_ATTR) && !SKIP.includes(c.tagName))
    .map((c) => ({
      id: c.getAttribute(EDIT_ATTR) ?? "",
      name: layerName(c),
      hidden: c.hasAttribute("data-hide"),
      locked: c.hasAttribute("data-de-lock"),
      children: c.tagName === "svg" ? [] : layersOf(c, depth + 1),
    }));
}

const CLASS_NAME: [RegExp, string][] = [
  [/\bb-nav\b|\bnav\b|navbar|menu/i, "Menu"],
  [/\bb-footer\b|footer|rodape/i, "Rodapé"],
  [/\bb-hero|hero|topo/i, "Topo"],
  [/marquee/i, "Faixa rolando"],
  [/\bb-cta\b|\bcta\b/i, "Chamada"],
  [/b-gallery|galeria|gallery/i, "Galeria"],
  [/b-faq|faq/i, "Perguntas"],
  [/b-steps/i, "Como funciona"],
  [/b-carousel|testimonial|depoiment/i, "Depoimentos"],
  [/b-stat/i, "Números"],
];
const ID_NAME: Record<string, string> = {
  topo: "Topo",
  servicos: "Serviços",
  sobre: "Sobre",
  depoimentos: "Depoimentos",
  contato: "Contato",
  precos: "Preços",
  duvidas: "Perguntas",
  equipe: "Equipe",
  galeria: "Galeria",
};
const TAG_NAME: Record<string, string> = { header: "Cabeçalho", footer: "Rodapé", nav: "Menu", section: "Seção", main: "Conteúdo", div: "Bloco", form: "Formulário" };

/** Seções do corpo da página (as filhas diretas do <body>), com nome legível. */
export function readOutline(doc: Document): OutlineItem[] {
  return Array.from(doc.body.children)
    .filter((el) => el.hasAttribute(EDIT_ATTR) && !["SCRIPT", "STYLE", "LINK", "TEMPLATE", "NOSCRIPT"].includes(el.tagName))
    .map((el) => {
      // Classes da seção e dos dois primeiros níveis de dentro (ex.: <section><div><div class="b-cta">)
      const inner = Array.from(el.querySelectorAll(":scope > *, :scope > * > *"))
        .slice(0, 8)
        .map((c) => c.getAttribute("class") ?? "")
        .join(" ");
      const cls = `${el.getAttribute("class") ?? ""} ${el.id} ${inner}`;
      const kind =
        el.getAttribute("data-name") ??
        ID_NAME[el.id] ??
        CLASS_NAME.find(([re]) => re.test(cls))?.[1] ??
        el.getAttribute("aria-label") ??
        TAG_NAME[el.tagName.toLowerCase()] ??
        el.tagName.toLowerCase();
      const heading = el.querySelector("h1,h2,h3")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      return {
        id: el.getAttribute(EDIT_ATTR) ?? "",
        kind,
        title: heading.slice(0, 48),
        hidden: el.hasAttribute("data-hide"),
        locked: el.hasAttribute("data-de-lock"),
        children: layersOf(el, 1),
      };
    });
}
