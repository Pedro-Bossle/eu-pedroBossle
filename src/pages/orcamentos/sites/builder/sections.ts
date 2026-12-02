/**
 * Biblioteca de seções do construtor. Cada seção é HTML com as classes do
 * kit (builder/kit.ts); animação e interatividade vêm por atributos, então
 * tudo continua editável no editor (texto no lugar, fotos, links, ícones).
 */
import { iconSvg } from "./icons";

export type SectionDef = { id: string; name: string; group: string; hint: string; html: () => string };

let seq = 0;
/** Foto provisória única (cada uma troca sozinha no painel Fotos). */
const ph = (label: string, w = 1200, h = 900) => {
  seq += 1;
  const n = `${Date.now().toString(36)}${seq}`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'><!--${n}--><defs><linearGradient id='g' x1='0' y1='0' x2='1' y2='1'><stop offset='0' stop-color='#e7eaf0'/><stop offset='1' stop-color='#cfd5df'/></linearGradient></defs><rect width='100%' height='100%' fill='url(#g)'/><text x='50%' y='50%' text-anchor='middle' dominant-baseline='middle' font-family='system-ui,sans-serif' font-size='${Math.round(w / 22)}' fill='#7b8494'>${label}</text></svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
};
const img = (label: string, alt: string, w?: number, h?: number) => `<img src="${ph(label, w, h)}" alt="${alt}">`;
const WA = "5554999999999";

export const SECTIONS: SectionDef[] = [
  {
    id: "nav",
    name: "Menu",
    group: "Estrutura",
    hint: "Logo, links e botão; fixo no topo ao rolar",
    html: () => `<header class="b-nav"><div class="b-wrap">
  <a class="b-brand" href="#topo">Seu<i>.</i>Negócio</a>
  <nav class="b-links" aria-label="Seções"><a href="#servicos">Serviços</a><a href="#sobre">Sobre</a><a href="#depoimentos">Depoimentos</a><a href="#contato">Contato</a></nav>
  <a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener">Fale conosco</a>
</div></header>`,
  },
  {
    id: "free-canvas",
    name: "Tela livre",
    group: "Estrutura",
    hint: "Como no Canva: arraste cada item para qualquer ponto, com guias de encaixe",
    html: () => `<section class="b-section"><div class="b-wrap"><div data-free style="min-height:520px">
  <div role="presentation" style="left:58%;top:30px;width:38%;aspect-ratio:1;border-radius:999px;background:var(--b-primary);opacity:.14"></div>
  <span class="b-eyebrow" style="left:0%;top:40px">Arraste à vontade</span>
  <h2 class="b-title" style="left:0%;top:84px;width:52%">Cada item fica exatamente onde você soltar</h2>
  <p class="b-lead" style="left:0%;top:250px;width:46%">Guias rosa ajudam a alinhar pelas bordas e pelo centro. No celular os itens viram uma coluna.</p>
  <a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener" style="left:0%;top:390px">Fale com a gente</a>
  <div class="b-img" style="left:56%;top:70px;width:40%;height:400px;border-radius:24px;overflow:hidden">${img("Sua foto", "Foto", 900, 900)}</div>
</div></div></section>`,
  },
  {
    id: "free-grid",
    name: "Grade livre",
    group: "Estrutura",
    hint: "Grade de 4 colunas: arraste itens para qualquer célula e estique pelas bordas",
    html: () => `<section class="b-section"><div class="b-wrap"><div data-grid style="--cols:4;--row-h:150px;--gap:20px">
  <article class="b-card" style="grid-column:1 / span 2;grid-row:1 / span 2" data-anim="fade-up"><span class="b-eyebrow">Destaque</span><h2 class="b-title">Monte do seu jeito</h2><p class="b-lead">Arraste os blocos para qualquer célula da grade e estique pelas bordas.</p></article>
  <div class="b-img" style="grid-column:3 / span 2;grid-row:1 / span 1" data-anim="zoom-in">${img("Foto", "Foto", 1200, 600)}</div>
  <article class="b-card" style="grid-column:3 / span 1;grid-row:2 / span 1" data-anim="fade-up"><h3>Item</h3><p class="b-muted">Texto curto.</p></article>
  <article class="b-card" style="grid-column:4 / span 1;grid-row:2 / span 1" data-anim="fade-up"><h3>Item</h3><p class="b-muted">Texto curto.</p></article>
</div></div></section>`,
  },
  {
    id: "hero-split",
    name: "Topo com foto",
    group: "Topo",
    hint: "Título forte, texto, dois botões e foto ao lado",
    html: () => `<section id="topo" class="b-wrap b-hero">
  <div data-stagger>
    <span class="b-badge" data-anim="fade-up"><b></b>Atendendo em Caxias do Sul</span>
    <h1 data-anim="fade-up">O jeito mais simples de resolver o seu problema</h1>
    <p class="b-lead" data-anim="fade-up">Explique em uma ou duas frases o que você faz, para quem e por que é diferente. Sem enrolação.</p>
    <div class="b-actions" data-anim="fade-up"><a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener">Pedir orçamento</a><a class="b-btn ghost" href="#servicos">Ver serviços</a></div>
  </div>
  <div class="b-img" data-anim="zoom-in" data-delay="200">${img("Sua foto principal", "Foto do negócio", 1000, 1250)}</div>
</section>`,
  },
  {
    id: "hero-center",
    name: "Topo centralizado",
    group: "Topo",
    hint: "Título grande no centro com brilho de cor",
    html: () => `<section id="topo" class="b-hero-center"><div class="b-wrap" data-stagger>
  <span class="b-badge" data-anim="fade-up"><b></b>Novidade</span>
  <h1 data-anim="blur-in">Uma frase que faz a pessoa querer saber mais</h1>
  <p class="b-lead" data-anim="fade-up">Complemente com o benefício principal e o que acontece depois do clique.</p>
  <div class="b-actions" data-anim="fade-up"><a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener">Começar agora</a><a class="b-btn ghost" href="#sobre">Saiba mais</a></div>
</div></section>`,
  },
  {
    id: "marquee",
    name: "Faixa rolando",
    group: "Prova",
    hint: "Marcas, cidades ou palavras passando sem parar",
    html: () => `<section class="b-marquee" aria-label="Quem confia"><div class="b-marquee-track">${Array.from({ length: 2 }, () => ["Cliente Um", "Marca Dois", "Empresa Três", "Loja Quatro", "Studio Cinco", "Grupo Seis"].map((t) => `<span>${t}</span>`).join("")).join("")}</div></section>`,
  },
  {
    id: "features",
    name: "Serviços em cartões",
    group: "Conteúdo",
    hint: "Três cartões com ícone, título e texto",
    html: () => `<section id="servicos" class="b-section"><div class="b-wrap">
  <div class="b-head b-center"><span class="b-eyebrow" data-anim="fade-up">Serviços</span><h2 class="b-title" data-anim="fade-up">O que fazemos por você</h2><p class="b-lead" data-anim="fade-up">Uma frase curta que resume a proposta.</p></div>
  <div class="b-grid b-g3" data-stagger>
    ${[["bolt", "Rápido", "Explique o primeiro benefício em uma frase direta."], ["shield", "Garantido", "Explique o segundo benefício e por que dá segurança."], ["heart", "Com cuidado", "Explique o terceiro benefício com um detalhe real."]]
      .map(([i, t, d]) => `<article class="b-card" data-anim="fade-up" data-hover="lift"><div class="b-icon">${iconSvg(i)}</div><h3>${t}</h3><p class="b-muted">${d}</p></article>`)
      .join("\n    ")}
  </div>
</div></section>`,
  },
  {
    id: "stats",
    name: "Números que contam",
    group: "Prova",
    hint: "Contadores animados (anos, clientes, avaliação)",
    html: () => `<section class="b-section b-alt"><div class="b-wrap"><div class="b-grid b-g4 b-center" data-stagger>
  <div class="b-stat" data-anim="fade-up"><strong data-counter="12" data-suffix=" anos">0</strong><span>de experiência</span></div>
  <div class="b-stat" data-anim="fade-up"><strong data-counter="1500" data-prefix="+">0</strong><span>clientes atendidos</span></div>
  <div class="b-stat" data-anim="fade-up"><strong data-counter="98" data-suffix="%">0</strong><span>recomendam</span></div>
  <div class="b-stat" data-anim="fade-up"><strong data-counter="24" data-suffix="h">0</strong><span>para responder</span></div>
</div></div></section>`,
  },
  {
    id: "about",
    name: "Sobre com foto",
    group: "Conteúdo",
    hint: "Texto, lista de diferenciais e foto",
    html: () => `<section id="sobre" class="b-section"><div class="b-wrap b-split">
  <div class="b-img" data-anim="slide-right" data-parallax="0.06">${img("Foto da equipe ou do lugar", "Nossa equipe", 1200, 960)}</div>
  <div data-stagger>
    <span class="b-eyebrow" data-anim="fade-up">Sobre</span>
    <h2 class="b-title" data-anim="fade-up">Uma história curta que gera confiança</h2>
    <p class="b-lead" data-anim="fade-up">Conte quem está por trás, há quanto tempo e o que vocês fazem de diferente.</p>
    <ul class="b-checks" data-anim="fade-up"><li>Primeiro diferencial concreto</li><li>Segundo diferencial concreto</li><li>Terceiro diferencial concreto</li></ul>
  </div>
</div></section>`,
  },
  {
    id: "gallery",
    name: "Galeria",
    group: "Conteúdo",
    hint: "Grade de fotos que ampliam ao clicar",
    html: () => `<section class="b-section"><div class="b-wrap">
  <div class="b-head"><span class="b-eyebrow" data-anim="fade-up">Trabalhos</span><h2 class="b-title" data-anim="fade-up">Veja alguns resultados</h2></div>
  <div class="b-gallery" data-lightbox data-stagger>${Array.from({ length: 6 }, (_, i) => `<button type="button" data-anim="zoom-in" aria-label="Ampliar foto ${i + 1}">${img(`Foto ${i + 1}`, `Trabalho ${i + 1}`, 900, 900)}</button>`).join("")}</div>
</div></section>`,
  },
  {
    id: "testimonials",
    name: "Depoimentos em carrossel",
    group: "Prova",
    hint: "Cartões que deslizam, com setas e troca automática",
    html: () => `<section id="depoimentos" class="b-section b-alt"><div class="b-wrap">
  <div class="b-head"><span class="b-eyebrow" data-anim="fade-up">Depoimentos</span><h2 class="b-title" data-anim="fade-up">Quem já é cliente</h2></div>
  <div class="b-carousel" data-carousel data-autoplay="5000" data-anim="fade-up">
    <div class="b-track">${[["Maria S.", "Atendimento rápido e resultado acima do esperado. Recomendo de olhos fechados."], ["João P.", "Explicaram tudo antes de começar e cumpriram o prazo. Voltarei com certeza."], ["Ana L.", "Fiquei impressionada com o cuidado em cada detalhe. Super indico."], ["Carlos R.", "Preço justo e um pós-venda que realmente responde."]]
      .map(([n, t]) => `<blockquote class="b-card b-quote"><div class="b-stars" aria-label="5 estrelas">★★★★★</div><p>“${t}”</p><footer><span class="b-avatar">${n[0]}</span><span><strong>${n}</strong><br><span class="b-muted">Cliente</span></span></footer></blockquote>`)
      .join("")}</div>
    <div class="b-arrows"><button type="button" data-dir="-1" aria-label="Anterior">←</button><button type="button" data-dir="1" aria-label="Próximo">→</button></div>
  </div>
</div></section>`,
  },
  {
    id: "pricing",
    name: "Preços (mensal/anual)",
    group: "Venda",
    hint: "Três planos com troca entre mensal e anual",
    html: () => {
      const plans = (yearly: boolean) =>
        [
          ["Essencial", yearly ? "R$ 990" : "R$ 99", false],
          ["Profissional", yearly ? "R$ 1.990" : "R$ 199", true],
          ["Completo", yearly ? "R$ 2.990" : "R$ 299", false],
        ]
          .map(
            ([n, p, f]) =>
              `<article class="b-card b-price${f ? " featured" : ""}" data-hover="lift"><h3>${n}</h3><div class="amount">${p}</div><span class="b-muted">${yearly ? "por ano" : "por mês"}</span><ul><li>Primeiro item incluído</li><li>Segundo item incluído</li><li>Terceiro item incluído</li></ul><a class="b-btn${f ? "" : " ghost"}" href="https://wa.me/${WA}" target="_blank" rel="noopener">Quero este</a></article>`,
          )
          .join("");
      return `<section id="precos" class="b-section"><div class="b-wrap b-center" data-tabs>
  <div class="b-head"><span class="b-eyebrow" data-anim="fade-up">Planos</span><h2 class="b-title" data-anim="fade-up">Escolha o melhor para você</h2></div>
  <div class="b-tablist" role="tablist" data-anim="fade-up"><button type="button" role="tab" data-tab="mensal">Mensal</button><button type="button" role="tab" data-tab="anual">Anual (2 meses grátis)</button></div>
  <div class="b-grid b-g3" data-panel="mensal" style="text-align:left">${plans(false)}</div>
  <div class="b-grid b-g3" data-panel="anual" style="text-align:left" hidden>${plans(true)}</div>
</div></section>`;
    },
  },
  {
    id: "steps",
    name: "Como funciona",
    group: "Conteúdo",
    hint: "Passos numerados (01, 02, 03…)",
    html: () => `<section class="b-section"><div class="b-wrap">
  <div class="b-head"><span class="b-eyebrow" data-anim="fade-up">Como funciona</span><h2 class="b-title" data-anim="fade-up">Do primeiro contato à entrega</h2></div>
  <div class="b-steps" data-stagger>${[["Você chama", "Conte o que precisa pelo WhatsApp."], ["A gente avalia", "Retornamos com um orçamento claro."], ["Mão na massa", "Executamos no prazo combinado."], ["Pronto", "Entrega com garantia e acompanhamento."]]
    .map(([t, d]) => `<div class="b-step" data-anim="fade-up"><h3>${t}</h3><p class="b-muted">${d}</p></div>`)
    .join("")}</div>
</div></section>`,
  },
  {
    id: "faq",
    name: "Perguntas frequentes",
    group: "Venda",
    hint: "Perguntas que abrem e fecham",
    html: () => `<section id="duvidas" class="b-section b-alt"><div class="b-wrap">
  <div class="b-head b-center"><span class="b-eyebrow" data-anim="fade-up">Dúvidas</span><h2 class="b-title" data-anim="fade-up">Perguntas frequentes</h2></div>
  <div class="b-faq" data-stagger>${[["Quanto tempo leva?", "Responda com um prazo médio e do que ele depende."], ["Como funciona o pagamento?", "Formas de pagamento, entrada e parcelamento."], ["Vocês atendem a minha cidade?", "Diga a área de atendimento e como funciona fora dela."], ["Tem garantia?", "Explique a garantia de forma simples."]]
    .map(([q, a], i) => `<details data-anim="fade-up"${i === 0 ? " open" : ""}><summary>${q}</summary><p>${a}</p></details>`)
    .join("")}</div>
</div></section>`,
  },
  {
    id: "cta",
    name: "Chamada final",
    group: "Venda",
    hint: "Bloco colorido com botão para o WhatsApp",
    html: () => `<section class="b-section"><div class="b-wrap"><div class="b-cta" data-anim="zoom-in">
  <h2>Pronto para começar? Fale com a gente hoje.</h2>
  <p>Resposta rápida pelo WhatsApp, sem compromisso.</p>
  <div class="b-actions"><a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener">Chamar no WhatsApp</a></div>
</div></div></section>`,
  },
  {
    id: "contact",
    name: "Contato (formulário WhatsApp)",
    group: "Venda",
    hint: "Formulário que vira mensagem no WhatsApp + endereço e horário",
    html: () => `<section id="contato" class="b-section b-alt"><div class="b-wrap b-split">
  <div data-stagger>
    <span class="b-eyebrow" data-anim="fade-up">Contato</span>
    <h2 class="b-title" data-anim="fade-up">Vamos conversar</h2>
    <dl class="b-info" data-anim="fade-up" style="margin-top:28px">
      <div><dt>Endereço</dt><dd>Rua Exemplo, 123 – Centro, Caxias do Sul</dd></div>
      <div><dt>Horário</dt><dd>Seg a sex, 8h às 18h · Sáb, 8h às 12h</dd></div>
      <div><dt>Telefone</dt><dd><a href="tel:+5554999999999">(54) 99999-9999</a></dd></div>
    </dl>
  </div>
  <form class="b-card b-form" data-wa="${WA}" data-msg="Olá! Vim pelo site." data-anim="slide-left">
    <label>Seu nome<input name="nome" required autocomplete="name"></label>
    <label>Assunto<select name="assunto"><option>Orçamento</option><option>Dúvida</option><option>Outro</option></select></label>
    <label>Mensagem<textarea name="mensagem" rows="4"></textarea></label>
    <button class="b-btn" type="submit">Enviar pelo WhatsApp</button>
  </form>
</div></section>`,
  },
  {
    id: "footer",
    name: "Rodapé",
    group: "Estrutura",
    hint: "Nome, links e direitos",
    html: () => `<footer class="b-footer"><div class="b-wrap">
  <span>© ${new Date().getFullYear()} Seu Negócio. Todos os direitos reservados.</span>
  <nav aria-label="Rodapé"><a href="#servicos">Serviços</a><a href="#contato">Contato</a><a href="https://www.instagram.com/" target="_blank" rel="noopener">Instagram</a></nav>
</div></footer>`,
  },
];


// ---------- Por nicho: topo + serviços prontos com textos do ramo ----------

type Niche = { id: string; name: string; eyebrow: string; title: string; lead: string; cta: string; photo: string; items: [string, string, string][] };
const NICHES: Niche[] = [
  { id: "pet", name: "Pet shop e veterinária", eyebrow: "Banho, tosa e veterinário", title: "Seu pet bem cuidado, do jeito que ele merece", lead: "Banho e tosa com hora marcada, leva e traz e veterinário de confiança no mesmo lugar.", cta: "Agendar banho", photo: "Foto de um pet feliz", items: [["heart", "Banho e tosa", "Produtos hipoalergênicos e tosa na tesoura ou na máquina."], ["shield", "Veterinário", "Consultas, vacinas e check-up com quem ama animais."], ["calendar", "Leva e traz", "Buscamos e entregamos o seu pet no horário combinado."]] },
  { id: "oficina", name: "Oficina mecânica", eyebrow: "Mecânica e revisão", title: "Seu carro revisado com preço justo e prazo cumprido", lead: "Diagnóstico honesto, orçamento antes de mexer e garantia no serviço.", cta: "Pedir orçamento", photo: "Foto da oficina", items: [["tool", "Revisão completa", "Óleo, filtros, freios e suspensão no prazo combinado."], ["bolt", "Diagnóstico rápido", "Scanner e mecânicos experientes para achar o problema de verdade."], ["shield", "Garantia", "Peças de qualidade e garantia por escrito em todo serviço."]] },
  { id: "clinica", name: "Clínica e consultório", eyebrow: "Saúde e bem-estar", title: "Atendimento humano, com horário que cabe na sua rotina", lead: "Profissionais especializados, agenda online e retorno sem complicação.", cta: "Agendar consulta", photo: "Foto do consultório", items: [["users", "Especialistas", "Equipe com experiência e atualização constante."], ["calendar", "Agenda fácil", "Marque e remarque pelo WhatsApp em poucos minutos."], ["heart", "Acolhimento", "Escuta atenta e plano de cuidado feito para você."]] },
  { id: "restaurante", name: "Restaurante e delivery", eyebrow: "Cozinha caseira", title: "Comida de verdade, quentinha, na sua mesa", lead: "Pratos do dia, marmitas e delivery rápido na região.", cta: "Pedir agora", photo: "Foto do prato principal", items: [["leaf", "Ingredientes frescos", "Comprados todo dia de produtores locais."], ["clock", "Entrega rápida", "Em até 40 minutos na sua casa ou trabalho."], ["star", "Avaliado 5 estrelas", "Centenas de clientes satisfeitos no delivery."]] },
  { id: "beleza", name: "Salão e estética", eyebrow: "Beleza e autoestima", title: "Saia daqui se sentindo ainda mais bonita", lead: "Cabelo, unhas, sobrancelhas e estética com profissionais caprichosas.", cta: "Agendar horário", photo: "Foto de um atendimento", items: [["sparkle", "Cabelo", "Corte, coloração, escova e tratamentos para todo tipo de fio."], ["heart", "Unhas e cílios", "Manicure, alongamento e extensão de cílios com cuidado."], ["award", "Estética", "Limpeza de pele, design de sobrancelhas e muito mais."]] },
  { id: "advocacia", name: "Advocacia", eyebrow: "Escritório de advocacia", title: "Orientação jurídica clara para proteger o que é seu", lead: "Atendimento próximo, linguagem simples e estratégia para cada caso.", cta: "Falar com um advogado", photo: "Foto do escritório", items: [["shield", "Direito do trabalho", "Rescisões, horas extras e acordos com segurança."], ["users", "Família", "Divórcio, pensão e inventário com discrição e cuidado."], ["award", "Empresarial", "Contratos, cobranças e prevenção de problemas."]] },
];

for (const n of NICHES) {
  SECTIONS.push({
    id: `niche-${n.id}`,
    name: n.name,
    group: "Por nicho",
    hint: "Topo + três serviços com textos do ramo, prontos para ajustar",
    html: () => `<section id="topo" class="b-wrap b-hero">
  <div data-stagger>
    <span class="b-badge" data-anim="fade-up"><b></b>${n.eyebrow}</span>
    <h1 data-anim="fade-up">${n.title}</h1>
    <p class="b-lead" data-anim="fade-up">${n.lead}</p>
    <div class="b-actions" data-anim="fade-up"><a class="b-btn" href="https://wa.me/${WA}" target="_blank" rel="noopener">${n.cta}</a><a class="b-btn ghost" href="#servicos">Ver serviços</a></div>
  </div>
  <div class="b-img" data-anim="zoom-in" data-delay="200">${img(n.photo, n.photo.replace(/^Foto (d[eao]s? )?/, ""), 1000, 1250)}</div>
</section>
<section id="servicos" class="b-section b-alt"><div class="b-wrap">
  <div class="b-head b-center"><span class="b-eyebrow" data-anim="fade-up">Serviços</span><h2 class="b-title" data-anim="fade-up">O que fazemos por você</h2></div>
  <div class="b-grid b-g3" data-stagger>
    ${n.items.map(([i, t, d]) => `<article class="b-card" data-anim="fade-up" data-hover="lift"><div class="b-icon">${iconSvg(i)}</div><h3>${t}</h3><p class="b-muted">${d}</p></article>`).join("\n    ")}
  </div>
</div></section>`,
  });
}

export const sectionById = (id: string) => SECTIONS.find((s) => s.id === id);

/** Seções da página em branco. */
export const BLANK_SECTIONS = ["nav", "hero-split", "features", "cta", "footer"];

export const ANIMS: { value: string; label: string }[] = [
  { value: "", label: "Sem animação" },
  { value: "fade-up", label: "Subir" },
  { value: "fade", label: "Surgir" },
  { value: "fade-down", label: "Descer" },
  { value: "slide-left", label: "Entrar pela direita" },
  { value: "slide-right", label: "Entrar pela esquerda" },
  { value: "zoom-in", label: "Zoom" },
  { value: "blur-in", label: "Desfoque" },
  { value: "flip-up", label: "Virar" },
];

export const HOVERS: { value: string; label: string }[] = [
  { value: "", label: "Nenhum" },
  { value: "lift", label: "Levantar" },
  { value: "grow", label: "Crescer" },
  { value: "glow", label: "Brilho" },
  { value: "tilt", label: "Inclinar 3D" },
];
