/**
 * Tudo o que o site usa para vender: WhatsApp, passos, garantia,
 * perguntas frequentes, opções do formulário e depoimentos.
 * Para mudar prazo ou texto, mexa só aqui.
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
      pt: "Depende do que o seu negócio precisa: uma página de vendas é bem diferente de um sistema com painel. Por isso começamos com uma conversa rápida e sem compromisso; depois você recebe a proposta fechada, por escrito, sem surpresa no meio do caminho.",
      en: "It depends on what your business needs: a landing page is very different from a system with a dashboard. So we start with a quick, no-strings chat; then you get a fixed proposal in writing, with no surprises.",
    },
  },
  {
    q: { pt: "Quanto tempo leva para ficar pronto?", en: "How long does it take?" },
    a: {
      pt: "Depende do tamanho do projeto. Uma página de vendas costuma levar de 1 a 2 semanas e um site completo, de 3 a 4, já contando o tempo dos seus ajustes. Se você já tem textos e fotos, anda mais rápido; se precisar de ajuda para criá-los, leva um pouco mais. O prazo exato entra por escrito na proposta, antes de começar.",
      en: "It depends on the size of the project. A landing page usually takes 1 to 2 weeks and a full website 3 to 4, including your tweaks. If you already have copy and photos it goes faster; if you need help creating them it takes a bit longer. The exact deadline goes in writing in the proposal, before we start.",
    },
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
    a: { pt: "Sim. No plano de cuidado mensal você me manda pelo WhatsApp e eu troco. Fora do plano, cada mudança é orçada à parte.", en: "Yes. On the monthly care plan you message me on WhatsApp and I change it. Outside the plan, each change is quoted separately." },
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

// ---------- O que o cliente pode pedir (formulário) ----------

/** Recursos que o cliente marca no formulário de contato. */
export const FEATURES: L[] = [
  { pt: "Agendamento online", en: "Online booking" },
  { pt: "Catálogo ou cardápio", en: "Catalog or menu" },
  { pt: "Pedido → WhatsApp", en: "Order → WhatsApp" },
  { pt: "Simulador de preço", en: "Price simulator" },
  { pt: "Blog / novidades", en: "Blog / news" },
  { pt: "Inglês ou espanhol", en: "English or Spanish" },
  { pt: "Mais páginas", en: "More pages" },
  { pt: "Logo e identidade", en: "Logo and branding" },
  { pt: "Login e painel", en: "Login and dashboard" },
];

/** O que o cliente já tem (muda o escopo da proposta). */
export const ALREADY_HAS: L[] = [
  { pt: "Domínio (.com.br)", en: "Domain" },
  { pt: "Hospedagem", en: "Hosting" },
  { pt: "Logo", en: "Logo" },
  { pt: "Fotos e textos", en: "Photos and copy" },
  { pt: "Site atual", en: "A current site" },
  { pt: "Nada ainda", en: "Nothing yet" },
];

// ---------- Depoimentos ----------

/**
 * Depoimentos REAIS de clientes. A seção só aparece quando houver algum.
 * Exemplo: { name: "Vera", company: "Tortas da Vera", text: { pt: "…", en: "…" } }
 */
export const TESTIMONIALS: { name: string; company: string; text: L }[] = [];
