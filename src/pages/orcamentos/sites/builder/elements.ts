/**
 * Elementos soltos (estilo Canva): textos, botões, formas, ícones, vídeo,
 * mapa e espaço. Entram onde você soltar, ou depois do item selecionado.
 */
import { iconSvg } from "./icons";

export type ElementDef = {
  id: string;
  name: string;
  group: string;
  /** Ícone do cartão no painel (path 24×24). */
  icon: string;
  /** Pede um endereço antes de inserir (vídeo do YouTube ou mapa). */
  ask?: { label: string; fallback: string };
  html: (answer?: string) => string;
};

const WA = "5554999999999";

/** Link do YouTube (watch, youtu.be, shorts) → endereço de incorporar. */
export function youtubeEmbed(url: string): string {
  const m = url.match(/(?:youtu\.be\/|v=|shorts\/|embed\/)([\w-]{11})/);
  return `https://www.youtube-nocookie.com/embed/${m ? m[1] : "dQw4w9WgXcQ"}`;
}

export const mapEmbed = (place: string) => `https://maps.google.com/maps?q=${encodeURIComponent(place || "Caxias do Sul, RS")}&output=embed`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export const ELEMENTS: ElementDef[] = [
  { id: "h1", name: "Título", group: "Textos", icon: "M6 4v16M18 4v16M6 12h12", html: () => `<h2 class="b-title" data-anim="fade-up">Um título que chama atenção</h2>` },
  { id: "h3", name: "Subtítulo", group: "Textos", icon: "M7 6v12M17 6v12M7 12h10", html: () => `<h3 style="font-size:1.4rem">Um subtítulo curto</h3>` },
  { id: "p", name: "Parágrafo", group: "Textos", icon: "M4 6h16M4 10h16M4 14h16M4 18h10", html: () => `<p class="b-lead">Escreva aqui um parágrafo explicando o que você faz e por que vale a pena.</p>` },
  { id: "eyebrow", name: "Etiqueta", group: "Textos", icon: "M4 12V4h8l8 8-8 8z", html: () => `<span class="b-eyebrow">Novidade</span>` },
  { id: "list", name: "Lista com ✓", group: "Textos", icon: "M9 6h11M9 12h11M9 18h11M4 6l1 1 2-2M4 12l1 1 2-2M4 18l1 1 2-2", html: () => `<ul class="b-checks"><li>Primeiro ponto forte</li><li>Segundo ponto forte</li><li>Terceiro ponto forte</li></ul>` },
  { id: "quote", name: "Citação", group: "Textos", icon: "M7 7h4v4c0 3-2 5-4 6M15 7h4v4c0 3-2 5-4 6", html: () => `<blockquote class="b-card b-quote"><div class="b-stars" aria-label="5 estrelas">★★★★★</div><p>“Um depoimento curto de um cliente satisfeito.”</p></blockquote>` },

  { id: "btn", name: "Botão", group: "Botões", icon: "M4 8h16v8H4z", html: () => `<a class="b-btn" href="#contato">Saiba mais</a>` },
  { id: "btn-ghost", name: "Botão contorno", group: "Botões", icon: "M4 8h16v8H4z", html: () => `<a class="b-btn ghost" href="#servicos">Ver mais</a>` },
  { id: "btn-wa", name: "Botão WhatsApp", group: "Botões", icon: "M21 12a9 9 0 0 1-13.5 7.8L3 21l1.3-4.4A9 9 0 1 1 21 12z", html: () => `<a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener">${iconSvg("chat").replace("<svg ", '<svg style="width:20px;height:20px;flex:none" ')}Chamar no WhatsApp</a>` },

  { id: "rect", name: "Retângulo", group: "Formas", icon: "M4 6h16v12H4z", html: () => `<div role="presentation" style="height:160px;border-radius:16px;background:var(--b-primary,#2f8f6a)"></div>` },
  { id: "circle", name: "Círculo", group: "Formas", icon: "M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", html: () => `<div role="presentation" style="width:160px;max-width:100%;aspect-ratio:1;border-radius:999px;background:var(--b-primary,#2f8f6a)"></div>` },
  { id: "line", name: "Linha", group: "Formas", icon: "M4 12h16", html: () => `<hr style="border:0;height:2px;background:var(--b-line,#ddd);margin:24px 0">` },
  { id: "card", name: "Cartão", group: "Formas", icon: "M4 5h16v14H4zM8 10h8M8 14h5", html: () => `<article class="b-card" data-hover="lift"><h3>Título do cartão</h3><p class="b-muted">Um texto curto dentro do cartão.</p></article>` },
  { id: "icon", name: "Ícone", group: "Formas", icon: "m12 3 2.6 5.6 6.1.6-4.6 4.1 1.3 6-5.4-3.1-5.4 3.1 1.3-6L3.3 9.2l6.1-.6z", html: () => `<div class="b-icon">${iconSvg("star")}</div>` },

  { id: "image", name: "Imagem", group: "Mídia", icon: "M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5", html: () => `<div class="b-img"><img src="data:image/svg+xml;charset=utf-8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='1200' height='800'><rect width='100%' height='100%' fill='#dfe3ea'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' font-family='system-ui' font-size='54' fill='#7b8494'>Sua imagem</text></svg>")}" alt="Imagem"></div>` },
  {
    id: "video",
    name: "Vídeo do YouTube",
    group: "Mídia",
    icon: "M3 6h18v12H3zM10 9l5 3-5 3z",
    ask: { label: "Link do vídeo do YouTube:", fallback: "https://www.youtube.com/watch?v=dQw4w9WgXcQ" },
    html: (url = "") =>
      `<div class="b-video" style="position:relative;aspect-ratio:16/9;border-radius:16px;overflow:hidden;background:#000"><iframe src="${esc(youtubeEmbed(url))}" title="Vídeo" style="position:absolute;inset:0;width:100%;height:100%;border:0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`,
  },
  {
    id: "map",
    name: "Mapa",
    group: "Mídia",
    icon: "M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11zM12 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4z",
    ask: { label: "Endereço para o mapa:", fallback: "Caxias do Sul, RS" },
    html: (place = "") =>
      `<div class="b-map" style="border-radius:16px;overflow:hidden;aspect-ratio:16/10"><iframe src="${esc(mapEmbed(place))}" title="Mapa: ${esc(place)}" style="width:100%;height:100%;border:0" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe></div>`,
  },
  { id: "spacer", name: "Espaço", group: "Mídia", icon: "M12 4v16M8 8l4-4 4 4M8 16l4 4 4-4", html: () => `<div role="presentation" style="height:64px"></div>` },
];

/** Bloco novo quando não há onde encaixar: uma seção simples envolvendo o elemento. */
export const wrapInSection = (html: string) => `<section class="b-section"><div class="b-wrap">${html}</div></section>`;
