/**
 * Páginas por ramo ("Site para barbearia em Caxias do Sul"): cada uma usa o
 * modelo pronto daquele ramo e fala as dores dele. Boas para o Google local.
 */
import type { ModelId } from "./models";

type L = { pt: string; en: string };

export type Niche = {
  slug: string;
  model: ModelId;
  /** "barbearias e salões": entra em "Site para …". */
  label: L;
  /** O que o site resolve, em 3 frases do dia a dia do ramo. */
  wins: L[];
};

export const NICHES: Niche[] = [
  {
    slug: "barbearia",
    model: "barbearia",
    label: { pt: "barbearias e salões", en: "barbershops and salons" },
    wins: [
      { pt: "Cliente escolhe serviço, profissional e horário e já chega no WhatsApp com tudo escrito.", en: "Clients pick service, barber and time and land on WhatsApp with it all written." },
      { pt: "Tabela de preços sempre atualizada: menos “quanto é o corte?” no direct.", en: "An always-updated price list: fewer “how much?” DMs." },
      { pt: "Fotos dos cortes e da equipe passam confiança antes da primeira visita.", en: "Photos of cuts and the team build trust before the first visit." },
    ],
  },
  {
    slug: "assistencia-tecnica",
    model: "assistencia",
    label: { pt: "assistências técnicas", en: "repair shops" },
    wins: [
      { pt: "Orçamento na hora: o cliente escolhe o aparelho e o defeito e vê o preço.", en: "Instant quotes: pick the device and issue and see the price." },
      { pt: "Status do conserto sem ficar ligando para a loja.", en: "Repair status without calling the shop." },
      { pt: "Garantia e prazo claros, aparecendo para quem procura no Google.", en: "Clear warranty and turnaround, visible on Google." },
    ],
  },
  {
    slug: "clinica-odontologica",
    model: "odonto",
    label: { pt: "clínicas odontológicas e de estética", en: "dental and aesthetic clinics" },
    wins: [
      { pt: "Simulador de clareamento e antes e depois que encantam o paciente.", en: "Whitening simulator and before/after that win patients." },
      { pt: "Tratamentos explicados em linguagem simples, sem medo.", en: "Treatments explained simply, without fear." },
      { pt: "Agendamento pelo WhatsApp com o tratamento já escolhido.", en: "WhatsApp booking with the treatment already chosen." },
    ],
  },
  {
    slug: "oficina-mecanica",
    model: "oficina",
    label: { pt: "oficinas mecânicas", en: "auto repair shops" },
    wins: [
      { pt: "Laudo de inspeção interativo: o cliente vê o que foi conferido no carro.", en: "Interactive inspection report: clients see what was checked." },
      { pt: "Preço claro antes de mexer, o que tira o medo de ser enganado.", en: "Clear pricing before work starts, no fear of being cheated." },
      { pt: "Aparece para quem busca “mecânico perto de mim”.", en: "Shows up for “mechanic near me” searches." },
    ],
  },
  {
    slug: "clinica-veterinaria",
    model: "veterinaria",
    label: { pt: "clínicas veterinárias e pet shops", en: "vet clinics and pet shops" },
    wins: [
      { pt: "Carteirinha do pet e serviços (banho, tosa, vacina) organizados.", en: "Pet card and services (bath, grooming, vaccines) organized." },
      { pt: "Plantão e leva e traz em destaque para quem tem urgência.", en: "On-call and pickup highlighted for urgent cases." },
      { pt: "Agendamento direto no WhatsApp, com o nome do pet.", en: "Booking straight to WhatsApp, with the pet's name." },
    ],
  },
  {
    slug: "agencia-de-viagens",
    model: "viagens",
    label: { pt: "agências de viagens", en: "travel agencies" },
    wins: [
      { pt: "Destinos em pôsteres que fazem sonhar e vender.", en: "Destination posters that inspire and sell." },
      { pt: "Monte sua passagem: o cliente manda o pedido completo.", en: "Build your trip: clients send a complete request." },
      { pt: "Pacotes e roteiros fáceis de atualizar a cada temporada.", en: "Packages easy to update every season." },
    ],
  },
  {
    slug: "hamburgueria",
    model: "hamburgueria",
    label: { pt: "hamburguerias e restaurantes", en: "burger joints and restaurants" },
    wins: [
      { pt: "Cardápio em abas, com fotos, e o pedido montado vai pronto para o WhatsApp.", en: "Tabbed menu with photos; orders go to WhatsApp ready." },
      { pt: "Sem taxa de aplicativo nos pedidos que vêm do seu site.", en: "No app fees on orders from your own site." },
      { pt: "Horário, endereço e entrega sempre certos no Google.", en: "Hours, address and delivery always right on Google." },
    ],
  },
  {
    slug: "escritorio-de-advocacia",
    model: "advocacia",
    label: { pt: "escritórios de advocacia", en: "law firms" },
    wins: [
      { pt: "Visual sério e editorial que passa autoridade.", en: "A serious, editorial look that conveys authority." },
      { pt: "Áreas de atuação explicadas para quem nunca contratou advogado.", en: "Practice areas explained for first-time clients." },
      { pt: "Contato direto e discreto, de acordo com as regras da OAB.", en: "Direct, discreet contact within bar rules." },
    ],
  },
  {
    slug: "imobiliaria",
    model: "imobiliaria",
    label: { pt: "imobiliárias e corretores", en: "real estate agencies" },
    wins: [
      { pt: "Busca por tipo, bairro e quartos, com imóvel em destaque.", en: "Search by type, area and bedrooms, with featured listings." },
      { pt: "Simulador de parcelas que qualifica o interessado.", en: "Mortgage simulator that qualifies leads." },
      { pt: "Cada imóvel com link próprio para mandar no WhatsApp.", en: "Each listing with its own shareable link." },
    ],
  },
  {
    slug: "pousada",
    model: "pousada",
    label: { pt: "pousadas e hotéis", en: "inns and hotels" },
    wins: [
      { pt: "Reserva direta pelo WhatsApp, sem comissão de site de reservas.", en: "Direct WhatsApp bookings, no OTA commission." },
      { pt: "Chalés, diárias e fotos que vendem a experiência da Serra.", en: "Rooms, rates and photos that sell the experience." },
      { pt: "Aparece para quem planeja a viagem pelo Google.", en: "Shows up for people planning trips on Google." },
    ],
  },
  {
    slug: "cafeteria",
    model: "cafeteria",
    label: { pt: "cafeterias e padarias", en: "coffee shops and bakeries" },
    wins: [
      { pt: "Cardápio bonito, horários e endereço sempre à mão.", en: "A beautiful menu, hours and address always at hand." },
      { pt: "Assinatura ou encomenda direto pelo WhatsApp.", en: "Subscriptions or orders straight via WhatsApp." },
      { pt: "Identidade que combina com a experiência da loja.", en: "A look that matches the in-store experience." },
    ],
  },
  {
    slug: "provedor-de-internet",
    model: "provedor",
    label: { pt: "provedores de internet", en: "internet providers" },
    wins: [
      { pt: "Planos por cidade e consulta de cobertura por CEP.", en: "Plans by city and coverage check by ZIP code." },
      { pt: "Assinatura começa no site e termina no WhatsApp do comercial.", en: "Sign-up starts on the site and ends on sales' WhatsApp." },
      { pt: "Segunda via e suporte fáceis de achar, menos ligação no SAC.", en: "Easy bill and support access, fewer calls." },
    ],
  },
  {
    slug: "cartomante",
    model: "cartomante",
    label: { pt: "cartomantes e tarólogas", en: "tarot and card readers" },
    wins: [
      { pt: "Quem chega pelo Instagram já brinca com as cartas e sai agendando no WhatsApp.", en: "Visitors from Instagram play with the cards and leave booking on WhatsApp." },
      { pt: "Consultas, tempo e valor claros: menos “quanto é?” no direct.", en: "Readings, length and price up front: fewer “how much?” DMs." },
      { pt: "Atendimento por vídeo aparece para quem procura no Google de qualquer cidade.", en: "Video readings show up for people searching on Google from any city." },
    ],
  },
];

export const nicheBySlug = (slug: string | undefined) => NICHES.find((n) => n.slug === slug);
