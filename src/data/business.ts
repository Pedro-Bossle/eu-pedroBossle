/**
 * Tudo o que o site usa para vender: WhatsApp, pacotes e preços, passos,
 * garantia, perguntas frequentes, calculadora e depoimentos.
 * Para mudar preço, prazo ou texto, mexa só aqui.
 */
import type { Locale } from "../i18n/localize";

type L = { pt: string; en: string };
export const tr = (v: L, locale: Locale) => v[locale] ?? v.pt;

/**
 * WhatsApp comercial (só números, com 55 + DDD).
 * Pode vir do ambiente (VITE_WHATSAPP) para trocar sem mexer no código.
 */
export const WHATSAPP = (import.meta.env.VITE_WHATSAPP as string | undefined)?.replace(/\D/g, "") || "5554996742031";

/** Link do WhatsApp com a mensagem já escrita. */
export const waLink = (message: string) => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;

export const WA_DEFAULT: L = {
  pt: "Oi, Pedro! Vim pelo site e quero um orçamento.",
  en: "Hi Pedro! I found your website and would like a quote.",
};

/** Moeda: os preços são "a partir de" e ficam aqui em reais. */
export const brl = (n: number) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });

// ---------- Pacotes ----------

export type Package = {
  id: string;
  name: L;
  /** Para quem é, numa linha. */
  for: L;
  /** Preço "a partir de" (R$). null = sob consulta. */
  from: number | null;
  /** Prazo da primeira versão no ar. */
  deadline: L;
  items: L[];
  /** O que este pacote NÃO tem (para comparar e puxar para o de cima). */
  excludes: L[];
  highlight?: boolean;
};

export const PACKAGES: Package[] = [
  {
    id: "landing",
    name: { pt: "Página de vendas", en: "Landing page" },
    for: { pt: "Para quem precisa aparecer e receber pedidos no WhatsApp rápido.", en: "To show up online and get WhatsApp leads fast." },
    from: 1800,
    deadline: { pt: "pronta em até 7 dias", en: "live in up to 7 days" },
    items: [
      { pt: "1 página completa, feita para celular", en: "1 complete page, mobile-first" },
      { pt: "Botão de WhatsApp com mensagem pronta", en: "WhatsApp button with a ready message" },
      { pt: "Google: título, descrição e mapa", en: "Google: title, description and map" },
      { pt: "Domínio e hospedagem configurados", en: "Domain and hosting set up" },
    ],
    excludes: [
      { pt: "Sem páginas extras, galeria ou blog", en: "No extra pages, gallery or blog" },
      { pt: "Sem agendamento, cardápio ou simulador", en: "No booking, menu or simulator" },
      { pt: "Sem período de ajustes depois de entregue", en: "No tweak period after launch" },
    ],
  },
  {
    id: "site",
    name: { pt: "Site completo", en: "Full website" },
    for: { pt: "Para negócios que querem mostrar serviços, preços e fotos e passar confiança.", en: "For businesses that want to show services, prices and photos." },
    from: 2200,
    deadline: { pt: "no ar em 2 a 3 semanas", en: "live in 2 to 3 weeks" },
    highlight: true,
    items: [
      { pt: "Até 5 seções ou páginas (serviços, sobre, galeria, contato…)", en: "Up to 5 sections or pages (services, about, gallery, contact…)" },
      { pt: "Recurso interativo do seu ramo (agendamento, cardápio, simulador…)", en: "An interactive feature for your niche (booking, menu, simulator…)" },
      { pt: "Animações leves e visual com a sua marca", en: "Light animations and your brand look" },
      { pt: "Google: preparado para aparecer na sua cidade", en: "Google: ready to rank in your city" },
      { pt: "30 dias de ajustes depois de entregue", en: "30 days of tweaks after launch" },
    ],
    excludes: [
      { pt: "Sem login nem painel para a sua equipe", en: "No login or dashboard for your team" },
      { pt: "Sem relatórios ou controle de caixa", en: "No reports or cash-flow control" },
    ],
  },
  {
    id: "system",
    name: { pt: "Sistema sob medida", en: "Custom system" },
    for: { pt: "Para organizar pedidos, orçamentos, clientes ou o caixa num lugar só.", en: "To manage orders, quotes, clients or cash flow in one place." },
    from: 3500,
    deadline: { pt: "entregue em fases, a primeira em 2 a 4 semanas", en: "delivered in phases, the first in 2 to 4 weeks" },
    items: [
      { pt: "Painel com login, no celular e no computador", en: "Dashboard with login, on phone and desktop" },
      { pt: "Orçamentos, recibos ou pedidos em PDF e WhatsApp", en: "Quotes, receipts or orders as PDF and WhatsApp" },
      { pt: "Relatórios e controle do que entra e sai", en: "Reports and cash-flow control" },
      { pt: "Pago por fase: você usa antes de seguir", en: "Paid per phase: you use it before moving on" },
    ],
    excludes: [
      { pt: "Não inclui o site de divulgação (é contratado à parte)", en: "Doesn't include the marketing website (sold separately)" },
      { pt: "É ferramenta interna: não aparece no Google", en: "Internal tool: doesn't show up on Google" },
    ],
  },
];

export const MAINTENANCE = {
  from: 120,
  name: { pt: "Plano de cuidado mensal", en: "Monthly care plan" } as L,
  text: {
    pt: "Hospedagem, domínio, cópias de segurança, pequenas mudanças (preço, foto, horário) e um olho no Google todo mês. Você não precisa se preocupar com nada técnico.",
    en: "Hosting, domain, backups, small changes (prices, photos, hours) and a monthly look at Google. You never deal with the technical side.",
  } as L,
};

// ---------- Como funciona ----------

export const STEPS: { title: L; text: L; when: L }[] = [
  {
    title: { pt: "Conversa rápida", en: "Quick chat" },
    text: { pt: "Pelo WhatsApp ou chamada: o que você vende, para quem e o que precisa que o site faça.", en: "On WhatsApp or a call: what you sell, to whom and what the site must do." },
    when: { pt: "dia 1", en: "day 1" },
  },
  {
    title: { pt: "Proposta clara", en: "Clear proposal" },
    text: { pt: "Escopo, prazo e valor fechados por escrito. Sem surpresa no meio do caminho.", en: "Scope, deadline and price in writing. No surprises halfway." },
    when: { pt: "em até 2 dias", en: "within 2 days" },
  },
  {
    title: { pt: "Primeira versão", en: "First version" },
    text: { pt: "Você vê o site funcionando num link, pede ajustes e eu ajusto até ficar do seu jeito.", en: "You see the site working on a link, ask for tweaks and I adjust until it fits." },
    when: { pt: "em 5 a 15 dias", en: "in 5 to 15 days" },
  },
  {
    title: { pt: "No ar", en: "Live" },
    text: { pt: "Domínio, Google e WhatsApp ligados. Mudanças depois ficam no plano mensal ou são orçadas à parte.", en: "Domain, Google and WhatsApp connected. Later changes go through the monthly plan or are quoted separately." },
    when: { pt: "você aprova, publica", en: "you approve, it goes live" },
  },
];

export const GUARANTEES: { title: L; text: L }[] = [
  { title: { pt: "Metade no início, metade no fim", en: "Half upfront, half at the end" }, text: { pt: "O restante só quando o site estiver pronto e aprovado por você.", en: "The rest only once the site is ready and approved by you." } },
  { title: { pt: "Ajustes até aprovar", en: "Tweaks until approved" }, text: { pt: "A primeira versão é sua para mexer: texto, foto, cor e ordem.", en: "The first version is yours to change: text, photos, colors and order." } },
  { title: { pt: "Tudo no seu nome", en: "Everything in your name" }, text: { pt: "Domínio e contas ficam com você. O site é seu, não fica preso a mim.", en: "Domain and accounts are yours. The site is yours, not locked to me." } },
];

// ---------- Perguntas frequentes ----------

export const FAQ: { q: L; a: L }[] = [
  {
    q: { pt: "Quanto custa um site?", en: "How much does a website cost?" },
    a: {
      pt: `Uma página de vendas começa em ${brl(PACKAGES[0].from!)} e um site completo em ${brl(PACKAGES[1].from!)}. O valor final depende do que o site precisa fazer; a calculadora aqui embaixo dá uma ideia e a proposta vem fechada, por escrito.`,
      en: `A landing page starts at ${brl(PACKAGES[0].from!)} and a full site at ${brl(PACKAGES[1].from!)}. The final price depends on what the site must do; the calculator below gives you an idea and the proposal comes in writing.`,
    },
  },
  {
    q: { pt: "Em quanto tempo fica pronto?", en: "How long does it take?" },
    a: { pt: "Uma página de vendas fica pronta em até 7 dias. Um site completo leva de 2 a 3 semanas, contando o tempo dos seus ajustes.", en: "A landing page takes up to 7 days. A full website takes 2 to 3 weeks, including your tweaks." },
  },
  {
    q: { pt: "Vou aparecer no Google?", en: "Will I show up on Google?" },
    a: { pt: "O site já sai preparado: título e descrição certos, velocidade, versão para celular, mapa e dados do negócio. Também ajudo a configurar o Perfil da Empresa no Google, que é o que aparece nas buscas da sua cidade.", en: "The site ships ready: proper title and description, speed, mobile version, map and business data. I also help set up your Google Business Profile." },
  },
  {
    q: { pt: "Preciso ter domínio e hospedagem?", en: "Do I need a domain and hosting?" },
    a: { pt: "Não. Eu registro o domínio (.com.br) no seu nome e cuido da hospedagem. Se você já tem, uso o que já existe.", en: "No. I register the domain in your name and handle hosting. If you already have them, I use what exists." },
  },
  {
    q: { pt: "Consigo mudar preço, foto e horário depois?", en: "Can I change prices, photos and hours later?" },
    a: { pt: "Sim. No plano de cuidado mensal você me manda pelo WhatsApp e eu troco. Fora do plano, cada mudança é orçada à parte. E o código é seu: se preferir, pode levá-lo para outro profissional.", en: "Yes. On the monthly care plan you message me on WhatsApp and I change it. Outside the plan, each change is quoted separately. And the code is yours: you can take it to another developer if you prefer." },
  },
  {
    q: { pt: "Atende fora de Caxias do Sul?", en: "Do you work outside Caxias do Sul?" },
    a: { pt: "Sim. Atendo toda a Serra Gaúcha presencialmente e o resto do Brasil pelo WhatsApp e por chamada de vídeo.", en: "Yes. In person across Serra Gaúcha and anywhere in Brazil via WhatsApp and video calls." },
  },
  {
    q: { pt: "Como é o pagamento?", en: "How do I pay?" },
    a: { pt: "Pix, transferência ou cartão: metade para começar e metade quando o site estiver pronto e aprovado. Sistemas maiores são pagos por fase.", en: "Pix, bank transfer or card: half to start and half once approved. Larger systems are paid per phase." },
  },
];

// ---------- Calculadora ----------

export type CalcOption = { id: string; label: L; price: number; hint?: L };

export const CALC_BASE: CalcOption[] = [
  { id: "landing", label: { pt: "Página de vendas (1 página)", en: "Landing page (1 page)" }, price: PACKAGES[0].from! },
  { id: "site", label: { pt: "Site completo (até 5 seções)", en: "Full website (up to 5 sections)" }, price: PACKAGES[1].from! },
  { id: "system", label: { pt: "Sistema com login e painel", en: "System with login and dashboard" }, price: PACKAGES[2].from! },
];

export const CALC_EXTRAS: CalcOption[] = [
  { id: "booking", label: { pt: "Agendamento online", en: "Online booking" }, price: 600, hint: { pt: "horários livres, confirmação no WhatsApp", en: "open slots, WhatsApp confirmation" } },
  { id: "catalog", label: { pt: "Catálogo ou cardápio que você mesmo edita", en: "Self-editable catalog or menu" }, price: 800 },
  { id: "order", label: { pt: "Monte seu pedido → WhatsApp", en: "Build your order → WhatsApp" }, price: 650 },
  { id: "quote", label: { pt: "Simulador ou calculadora de preço", en: "Price simulator or calculator" }, price: 550 },
  { id: "blog", label: { pt: "Blog / novidades", en: "Blog / news" }, price: 450 },
  { id: "en", label: { pt: "Versão em inglês ou espanhol", en: "English or Spanish version" }, price: 550 },
  { id: "pages", label: { pt: "Páginas extras (cada 3)", en: "Extra pages (each 3)" }, price: 400 },
  { id: "brand", label: { pt: "Ajuda com logo e identidade", en: "Help with logo and branding" }, price: 450 },
];

/** Faixa de preço: o valor estimado e +25% (varia com o conteúdo). */
export const calcRange = (total: number) => [total, Math.round((total * 1.25) / 50) * 50] as const;

// ---------- Depoimentos ----------

/**
 * Depoimentos REAIS de clientes. A seção só aparece quando houver algum.
 * Exemplo: { name: "Vera", company: "Tortas da Vera", text: { pt: "…", en: "…" } }
 */
export const TESTIMONIALS: { name: string; company: string; text: L }[] = [];
