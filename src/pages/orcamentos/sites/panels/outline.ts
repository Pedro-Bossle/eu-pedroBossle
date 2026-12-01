import { EDIT_ATTR } from "../templateDoc";

export type OutlineItem = { id: string; kind: string; title: string };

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
        ID_NAME[el.id] ??
        CLASS_NAME.find(([re]) => re.test(cls))?.[1] ??
        el.getAttribute("aria-label") ??
        TAG_NAME[el.tagName.toLowerCase()] ??
        el.tagName.toLowerCase();
      const heading = el.querySelector("h1,h2,h3")?.textContent?.replace(/\s+/g, " ").trim() ?? "";
      return { id: el.getAttribute(EDIT_ATTR) ?? "", kind, title: heading.slice(0, 48) };
    });
}
