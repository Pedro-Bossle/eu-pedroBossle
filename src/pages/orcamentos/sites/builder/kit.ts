/**
 * Base do construtor de páginas: estilo (variáveis --b-*), animações por
 * atributo e o script de interatividade que vai junto no .html exportado.
 *
 * Tudo é dirigido por atributos, para o editor só precisar mexer no HTML:
 * - data-anim="fade-up|fade|fade-down|slide-left|slide-right|zoom-in|blur-in|flip-up" (+ data-delay em ms)
 * - data-stagger nos pais: os filhos com data-anim entram em sequência
 * - data-hover="lift|glow|tilt|grow"
 * - data-counter="1200" (+ data-prefix / data-suffix)
 * - data-tabs + [data-tab]/[data-panel]; data-carousel; data-lightbox; data-parallax="0.2"
 * - form[data-wa="5554999999999"]: monta a mensagem com os campos e abre o WhatsApp
 */

export const BUILDER_STYLE_ID = "b-kit";
export const BUILDER_SCRIPT_ID = "b-runtime";

/** Variáveis do construtor (cores, fontes, medidas). */
export const BUILDER_VARS = `
:root{
  --b-bg:#ffffff; --b-surface:#f3f5f8; --b-text:#12151b; --b-muted:#5b6472;
  --b-primary:#2f6fed; --b-on-primary:#ffffff; --b-secondary:#0f9d8a; --b-accent:#f5b83d;
  --b-line:rgba(18,21,27,.12);
  --b-display:"Plus Jakarta Sans",system-ui,sans-serif; --b-body:"Inter",system-ui,sans-serif;
  --b-radius:18px; --b-maxw:1180px; --b-gutter:clamp(18px,4vw,48px); --b-dur:.8s;
}
`.trim();

/** Estilo base da página (só na página do zero; não entra em modelos prontos). */
export const BUILDER_BASE = `
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth}
html,body{overflow-x:clip}
body{background:var(--b-bg);color:var(--b-text);font:400 17px/1.6 var(--b-body);-webkit-font-smoothing:antialiased}
img{max-width:100%;display:block}
a{color:inherit}
button,input,textarea,select{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--b-primary);outline-offset:3px}
h1,h2,h3,h4{font-family:var(--b-display);line-height:1.08;letter-spacing:-.025em;font-weight:800;text-wrap:balance}
`.trim();

/** Componentes, animações e grade (podem entrar em qualquer modelo). */
export const BUILDER_COMPONENTS = `
/* grade livre (data-grid): colunas, altura mínima das linhas e espaço por variáveis */
html [data-grid]{display:grid!important;grid-template-columns:repeat(var(--cols,3),minmax(0,1fr))!important;grid-auto-rows:minmax(var(--row-h,80px),auto)!important;gap:var(--gap,24px)!important;align-items:stretch}
html [data-grid]>*{min-width:0}
html [data-grid]>.b-img img{height:100%}
@media(max-width:700px){html [data-grid]{grid-template-columns:minmax(0,1fr)!important}html [data-grid]>*{grid-column:auto!important;grid-row:auto!important}}
/* tela livre (data-free): cada item fica onde foi solto (left em %, top em px); no celular vira coluna */
html [data-free]{position:relative!important;display:block!important;min-height:420px}
html [data-free]>*{position:absolute!important;margin:0!important;box-sizing:border-box}
html [data-free]>.b-img img{width:100%;height:100%;object-fit:cover}
@media(max-width:700px){html [data-free]{display:flex!important;flex-direction:column;align-items:flex-start;gap:16px;min-height:0!important;height:auto!important}html [data-free]>*{position:static!important;left:auto!important;top:auto!important;width:auto!important;max-width:100%!important}html [data-free]>.b-img,html [data-free]>.b-video,html [data-free]>.b-map,html [data-free]>div[role=presentation]{width:100%!important}}
.b-wrap{max-width:var(--b-maxw);margin-inline:auto;padding-inline:var(--b-gutter)}
.b-section{padding-block:clamp(64px,9vw,120px)}
.b-alt{background:var(--b-surface)}
.b-dark{background:var(--b-text);color:var(--b-bg)}
.b-dark .b-muted{color:color-mix(in srgb,var(--b-bg) 72%,transparent)}
.b-eyebrow{display:inline-block;font:700 13px/1 var(--b-body);letter-spacing:.12em;text-transform:uppercase;color:var(--b-primary);margin-bottom:14px}
.b-title{font-size:clamp(32px,4.6vw,56px)}
.b-lead{font-size:clamp(17px,1.5vw,20px);color:var(--b-muted);max-width:60ch;margin-top:16px}
.b-muted{color:var(--b-muted)}
.b-center{text-align:center}.b-center .b-lead{margin-inline:auto}
.b-head{margin-bottom:clamp(32px,5vw,56px)}
.b-btn{display:inline-flex;align-items:center;justify-content:center;gap:10px;min-height:52px;padding:0 26px;border-radius:999px;background:var(--b-primary);color:var(--b-on-primary);font-weight:700;text-decoration:none;border:0;cursor:pointer;transition:transform .2s,box-shadow .2s,background .2s}
.b-btn:hover{transform:translateY(-2px);box-shadow:0 10px 30px -10px color-mix(in srgb,var(--b-primary) 70%,transparent)}
.b-btn.ghost{background:transparent;color:inherit;box-shadow:inset 0 0 0 2px var(--b-line)}
.b-actions{display:flex;flex-wrap:wrap;gap:12px;margin-top:30px}
.b-center .b-actions{justify-content:center}
.b-card{background:var(--b-bg);border:1px solid var(--b-line);border-radius:var(--b-radius);padding:clamp(22px,2.6vw,32px)}
.b-alt .b-card{background:var(--b-bg)}
.b-grid{display:grid;gap:clamp(16px,2.4vw,28px)}
.b-g2{grid-template-columns:repeat(auto-fit,minmax(min(100%,420px),1fr))}
.b-g3{grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr))}
.b-g4{grid-template-columns:repeat(auto-fit,minmax(min(100%,220px),1fr))}
.b-icon{display:grid;place-items:center;width:52px;height:52px;border-radius:14px;background:color-mix(in srgb,var(--b-primary) 12%,transparent);color:var(--b-primary);margin-bottom:18px}
.b-icon svg{width:26px;height:26px}
.b-img{border-radius:var(--b-radius);overflow:hidden;background:var(--b-surface)}
.b-img img{width:100%;height:100%;object-fit:cover}
/* nav */
.b-nav{position:sticky;top:0;z-index:20;background:color-mix(in srgb,var(--b-bg) 88%,transparent);backdrop-filter:blur(12px);transition:box-shadow .3s}
.b-nav.scrolled{box-shadow:0 1px 0 var(--b-line)}
.b-nav .b-wrap{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:72px}
.b-brand{font:800 22px/1 var(--b-display);text-decoration:none;letter-spacing:-.02em}
.b-brand i{font-style:normal;color:var(--b-primary)}
.b-links{display:flex;gap:28px;font-weight:500}
.b-links a{text-decoration:none;color:var(--b-muted)}.b-links a:hover{color:var(--b-text)}
@media(max-width:820px){.b-links{display:none}}
/* hero */
.b-hero{display:grid;grid-template-columns:1.05fr .95fr;gap:clamp(28px,5vw,72px);align-items:center;padding-block:clamp(40px,7vw,96px)}
.b-hero h1{font-size:clamp(38px,5.2vw,68px)}
.b-hero .b-img{aspect-ratio:4/5}
@media(max-width:900px){.b-hero{grid-template-columns:1fr}.b-hero .b-img{aspect-ratio:4/3}}
.b-hero-center{text-align:center;padding-block:clamp(72px,12vw,160px);background:radial-gradient(60% 60% at 50% 0%,color-mix(in srgb,var(--b-primary) 18%,transparent),transparent 70%)}
.b-hero-center h1{font-size:clamp(42px,6.6vw,92px);max-width:16ch;margin-inline:auto}
.b-hero-center .b-lead{margin-inline:auto}.b-hero-center .b-actions{justify-content:center}
.b-badge{display:inline-flex;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:var(--b-surface);border:1px solid var(--b-line);font-size:14px;font-weight:600;margin-bottom:22px}
.b-badge b{width:8px;height:8px;border-radius:50%;background:var(--b-secondary);box-shadow:0 0 0 4px color-mix(in srgb,var(--b-secondary) 25%,transparent)}
/* marquee */
.b-marquee{overflow:hidden;padding-block:28px;border-block:1px solid var(--b-line);-webkit-mask:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent);mask:linear-gradient(90deg,transparent,#000 10%,#000 90%,transparent)}
.b-marquee-track{display:flex;gap:56px;width:max-content;animation:b-marquee 28s linear infinite}
.b-marquee:hover .b-marquee-track{animation-play-state:paused}
.b-marquee-track span{font:800 clamp(20px,2.4vw,30px)/1 var(--b-display);color:var(--b-muted);white-space:nowrap;opacity:.8}
@keyframes b-marquee{to{transform:translateX(-50%)}}
/* stats */
.b-stat strong{display:block;font:800 clamp(38px,5vw,60px)/1 var(--b-display);color:var(--b-primary)}
.b-stat span{display:block;margin-top:8px;color:var(--b-muted)}
/* split */
.b-split{display:grid;grid-template-columns:1fr 1fr;gap:clamp(28px,5vw,72px);align-items:center}
.b-split .b-img{aspect-ratio:5/4}
.b-split.rev>:first-child{order:2}
@media(max-width:900px){.b-split{grid-template-columns:1fr}.b-split.rev>:first-child{order:0}}
.b-checks{list-style:none;padding:0;margin-top:24px;display:grid;gap:12px}
.b-checks li{display:flex;gap:12px;align-items:flex-start}
.b-checks li::before{content:"";flex:none;width:22px;height:22px;margin-top:2px;border-radius:50%;background:var(--b-secondary) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='white' stroke-width='3' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M20 6 9 17l-5-5'/%3E%3C/svg%3E") center/14px no-repeat}
/* gallery */
.b-gallery{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,240px),1fr));gap:12px}
.b-gallery button{padding:0;border:0;background:none;cursor:zoom-in;border-radius:14px;overflow:hidden;aspect-ratio:1}
.b-gallery img{width:100%;height:100%;object-fit:cover;transition:transform .5s}
.b-gallery button:hover img{transform:scale(1.06)}
.b-lightbox{position:fixed;inset:0;z-index:100;display:grid;place-items:center;background:rgba(0,0,0,.86);padding:24px;opacity:0;pointer-events:none;transition:opacity .25s}
.b-lightbox.open{opacity:1;pointer-events:auto}
.b-lightbox img{max-height:86vh;width:auto;border-radius:12px}
.b-lightbox button{position:absolute;top:18px;right:18px;width:44px;height:44px;border-radius:50%;border:0;background:#fff;color:#111;font-size:22px;cursor:pointer}
/* carousel */
.b-carousel{position:relative}
.b-track{display:grid;grid-auto-flow:column;grid-auto-columns:min(86%,420px);gap:18px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;padding-bottom:6px}
.b-track::-webkit-scrollbar{display:none}
.b-track>*{scroll-snap-align:start}
.b-arrows{display:flex;gap:10px;margin-top:22px}
.b-arrows button{width:48px;height:48px;border-radius:50%;border:1px solid var(--b-line);background:var(--b-bg);cursor:pointer;font-size:20px;transition:background .2s}
.b-arrows button:hover{background:var(--b-surface)}
.b-quote p{font-size:18px}
.b-quote footer{display:flex;align-items:center;gap:12px;margin-top:20px}
.b-avatar{width:44px;height:44px;border-radius:50%;display:grid;place-items:center;background:var(--b-primary);color:var(--b-on-primary);font-weight:800}
.b-stars{color:var(--b-accent);letter-spacing:2px;margin-bottom:12px}
/* tabs / pricing */
.b-tablist{display:inline-flex;padding:5px;border-radius:999px;background:var(--b-surface);border:1px solid var(--b-line);gap:4px;margin-bottom:32px}
.b-tablist button{border:0;background:none;padding:10px 20px;border-radius:999px;font-weight:600;cursor:pointer;color:var(--b-muted)}
.b-tablist button[aria-selected=true]{background:var(--b-bg);color:var(--b-text);box-shadow:0 1px 4px rgba(0,0,0,.08)}
[data-panel][hidden]{display:none!important}
.b-price{display:flex;flex-direction:column}
.b-price.featured{border:2px solid var(--b-primary);box-shadow:0 30px 60px -30px color-mix(in srgb,var(--b-primary) 60%,transparent)}
.b-price .amount{font:800 44px/1 var(--b-display);margin-block:14px 6px}
.b-price ul{list-style:none;padding:0;margin:20px 0 26px;display:grid;gap:10px;color:var(--b-muted)}
.b-price ul li::before{content:"✓  ";color:var(--b-secondary);font-weight:800}
.b-price .b-btn{margin-top:auto}
/* faq */
.b-faq{max-width:820px;margin-inline:auto;display:grid;gap:12px}
.b-faq details{border:1px solid var(--b-line);border-radius:14px;background:var(--b-bg);padding:0 22px;transition:background .2s}
.b-faq summary{list-style:none;cursor:pointer;padding:20px 0;font-weight:700;display:flex;justify-content:space-between;gap:16px}
.b-faq summary::-webkit-details-marker{display:none}
.b-faq summary::after{content:"+";font-size:24px;line-height:1;transition:transform .3s;color:var(--b-primary)}
.b-faq details[open] summary::after{transform:rotate(45deg)}
.b-faq details p{padding-bottom:20px;color:var(--b-muted);animation:b-open .35s ease}
@keyframes b-open{from{opacity:0;transform:translateY(-6px)}}
/* steps */
.b-steps{counter-reset:s;display:grid;gap:18px;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr))}
.b-step{counter-increment:s;position:relative;padding-top:64px}
.b-step::before{content:counter(s,decimal-leading-zero);position:absolute;top:0;left:0;font:800 44px/1 var(--b-display);color:color-mix(in srgb,var(--b-primary) 35%,transparent)}
/* cta */
.b-cta{border-radius:calc(var(--b-radius) + 10px);padding:clamp(40px,6vw,80px);background:linear-gradient(135deg,var(--b-primary),color-mix(in srgb,var(--b-primary) 55%,var(--b-secondary)));color:var(--b-on-primary);text-align:center;overflow:hidden;position:relative}
.b-cta h2{font-size:clamp(30px,4.4vw,54px);max-width:18ch;margin-inline:auto}
.b-cta p{opacity:.88;margin:16px auto 0;max-width:52ch}
.b-cta .b-btn{background:var(--b-on-primary);color:var(--b-primary)}
.b-cta .b-actions{justify-content:center}
/* form */
.b-form{display:grid;gap:14px}
.b-form label{display:grid;gap:6px;font-weight:600;font-size:15px}
.b-form input,.b-form textarea,.b-form select{width:100%;padding:14px 16px;border-radius:12px;border:1px solid var(--b-line);background:var(--b-bg)}
.b-form input:focus,.b-form textarea:focus{outline:2px solid var(--b-primary);outline-offset:1px}
.b-info{display:grid;gap:18px}
.b-info dt{font-weight:700}.b-info dd{margin:2px 0 0;color:var(--b-muted)}
/* footer */
.b-footer{padding-block:48px;border-top:1px solid var(--b-line);color:var(--b-muted);font-size:15px}
.b-footer .b-wrap{display:flex;flex-wrap:wrap;justify-content:space-between;gap:20px;align-items:center}
.b-footer nav{display:flex;gap:20px;flex-wrap:wrap}.b-footer a{text-decoration:none}
/* animações de entrada (só com JS) */
html.b-js [data-anim]{opacity:0;transition:opacity var(--b-dur) cubic-bezier(.2,.7,.2,1),transform var(--b-dur) cubic-bezier(.2,.7,.2,1),filter var(--b-dur) ease;transition-delay:var(--d,0ms);will-change:transform,opacity}
html.b-js [data-anim=fade-up]{transform:translateY(40px)}
html.b-js [data-anim=fade-down]{transform:translateY(-40px)}
html.b-js [data-anim=slide-left]{transform:translateX(60px)}
html.b-js [data-anim=slide-right]{transform:translateX(-60px)}
html.b-js [data-anim=zoom-in]{transform:scale(.88)}
html.b-js [data-anim=blur-in]{filter:blur(14px);transform:scale(1.04)}
html.b-js [data-anim=flip-up]{transform:perspective(800px) rotateX(18deg) translateY(30px);transform-origin:50% 100%}
html.b-js [data-anim].b-in{opacity:1;transform:none;filter:none}
[data-hover]{transition:transform .35s cubic-bezier(.2,.7,.2,1),box-shadow .35s}
[data-hover=lift]:hover{transform:translateY(-8px);box-shadow:0 24px 50px -24px rgba(0,0,0,.35)}
[data-hover=grow]:hover{transform:scale(1.04)}
[data-hover=glow]:hover{box-shadow:0 0 0 3px color-mix(in srgb,var(--b-primary) 35%,transparent),0 20px 50px -20px color-mix(in srgb,var(--b-primary) 70%,transparent)}
[data-hover=tilt]{transform-style:preserve-3d}
@media(prefers-reduced-motion:reduce){html.b-js [data-anim]{opacity:1;transform:none;filter:none;transition:none}.b-marquee-track{animation:none}[data-hover]:hover{transform:none}html{scroll-behavior:auto}}

`.trim();

export const BUILDER_CSS = `${BUILDER_VARS}\n${BUILDER_BASE}\n${BUILDER_COMPONENTS}`;


/** Script de interatividade (vai junto no .html; sem dependências). */
export const BUILDER_JS = `
(function(){
  if(window.__bRuntime)return;window.__bRuntime=1;
  var d=document,RM=matchMedia('(prefers-reduced-motion: reduce)').matches;
  d.documentElement.classList.add('b-js');
  function all(s,r){return Array.prototype.slice.call((r||d).querySelectorAll(s))}
  // Entrada animada
  all('[data-stagger]').forEach(function(p){all('[data-anim]',p).forEach(function(el,i){if(!el.hasAttribute('data-delay'))el.style.setProperty('--d',(i*90)+'ms')})});
  all('[data-anim][data-delay]').forEach(function(el){el.style.setProperty('--d',(parseInt(el.getAttribute('data-delay'),10)||0)+'ms')});
  var io='IntersectionObserver' in window&&!RM?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('b-in');io.unobserve(e.target)}})},{threshold:.12,rootMargin:'0px 0px -6% 0px'}):null;
  all('[data-anim]').forEach(function(el){io?io.observe(el):el.classList.add('b-in')});
  // Contadores
  function count(el){var to=parseFloat(el.getAttribute('data-counter'))||0,pre=el.getAttribute('data-prefix')||'',suf=el.getAttribute('data-suffix')||'',t0=null,dur=1600;
    if(RM){el.textContent=pre+to.toLocaleString('pt-BR')+suf;return}
    function step(t){t0=t0||t;var p=Math.min(1,(t-t0)/dur),v=to*(1-Math.pow(1-p,3));el.textContent=pre+Math.round(v).toLocaleString('pt-BR')+suf;if(p<1)requestAnimationFrame(step)}requestAnimationFrame(step)}
  var co='IntersectionObserver' in window?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);co.unobserve(e.target)}})},{threshold:.5}):null;
  all('[data-counter]').forEach(function(el){co?co.observe(el):count(el)});
  // Abas
  all('[data-tabs]').forEach(function(box){var tabs=all('[data-tab]',box),panels=all('[data-panel]',box);
    function show(k){tabs.forEach(function(t){t.setAttribute('aria-selected',String(t.getAttribute('data-tab')===k))});panels.forEach(function(p){p.hidden=p.getAttribute('data-panel')!==k})}
    tabs.forEach(function(t){t.addEventListener('click',function(){show(t.getAttribute('data-tab'))})});if(tabs[0])show(tabs[0].getAttribute('data-tab'))});
  // Carrossel
  all('[data-carousel]').forEach(function(box){var tr=box.querySelector('.b-track');if(!tr)return;
    all('[data-dir]',box).forEach(function(b){b.addEventListener('click',function(){var c=tr.firstElementChild,w=c?c.getBoundingClientRect().width+18:300;tr.scrollBy({left:w*(+b.getAttribute('data-dir')),behavior:RM?'auto':'smooth'})})});
    var auto=parseInt(box.getAttribute('data-autoplay'),10);if(auto&&!RM){setInterval(function(){if(box.matches(':hover'))return;var end=tr.scrollLeft+tr.clientWidth>=tr.scrollWidth-4;tr.scrollTo({left:end?0:tr.scrollLeft+tr.clientWidth*.9,behavior:'smooth'})},auto)}});
  // Galeria ampliada
  var lb=null;all('[data-lightbox] button').forEach(function(b){b.addEventListener('click',function(){var img=b.querySelector('img');if(!img)return;
    if(!lb){lb=d.createElement('div');lb.className='b-lightbox';lb.innerHTML='<img alt=""><button type="button" aria-label="Fechar">×</button>';d.body.appendChild(lb);lb.addEventListener('click',function(e){if(e.target!==lb.querySelector('img'))lb.classList.remove('open')});d.addEventListener('keydown',function(e){if(e.key==='Escape')lb.classList.remove('open')})}
    var big=lb.querySelector('img');big.src=img.currentSrc||img.src;big.alt=img.alt;lb.classList.add('open')})});
  // Parallax
  var px=all('[data-parallax]');if(px.length&&!RM){var tick=false;addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){px.forEach(function(el){var r=el.getBoundingClientRect(),f=parseFloat(el.getAttribute('data-parallax'))||.15;el.style.transform='translateY('+((r.top+r.height/2-innerHeight/2)*-f).toFixed(1)+'px)'});tick=false})},{passive:true})}
  // Inclinação 3D
  all('[data-hover=tilt]').forEach(function(el){if(RM)return;el.addEventListener('mousemove',function(e){var r=el.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;el.style.transform='perspective(700px) rotateX('+(-y*8)+'deg) rotateY('+(x*10)+'deg)'});el.addEventListener('mouseleave',function(){el.style.transform=''})});
  // Menu com sombra ao rolar
  var nav=d.querySelector('.b-nav');if(nav){var onS=function(){nav.classList.toggle('scrolled',scrollY>8)};addEventListener('scroll',onS,{passive:true});onS()}
  // Formulário para o WhatsApp
  all('form[data-wa]').forEach(function(f){f.addEventListener('submit',function(e){e.preventDefault();var lines=[];all('input,textarea,select',f).forEach(function(i){if(!i.value)return;var l=f.querySelector('label[for="'+i.id+'"]');var name=(i.closest('label')||l||{}).textContent||i.name;lines.push((name.trim().split('\\n')[0])+': '+i.value)});
    var head=f.getAttribute('data-msg')||'Olá! Vim pelo site.';open('https://wa.me/'+f.getAttribute('data-wa')+'?text='+encodeURIComponent(head+'\\n'+lines.join('\\n')),'_blank','noopener')})});
})();
`.trim();

const FONTS_LINK = "https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&family=Inter:wght@400;500;600;700&display=swap";

/**
 * Atualiza o estilo e o script do construtor já gravados num site para a versão
 * atual (sites criados antes recebem as correções). Página do zero tem o estilo
 * completo; modelo pronto, só variáveis e componentes.
 */
export function refreshBuilderKit(doc: Document): void {
  const st = doc.getElementById(BUILDER_STYLE_ID);
  if (st) st.textContent = st.getAttribute("data-kind") === "full" || st.textContent?.includes("html,body{overflow-x:clip}") || /body\{background:var\(--b-bg\)/.test(st.textContent ?? "") ? BUILDER_CSS : `${BUILDER_VARS}\n${BUILDER_COMPONENTS}`;
  if (st && /body\{background:var\(--b-bg\)/.test(st.textContent ?? "")) st.setAttribute("data-kind", "full");
  const sc = doc.getElementById(BUILDER_SCRIPT_ID);
  if (sc) sc.textContent = BUILDER_JS;
}

/** Garante o estilo e o script do construtor num documento (modelo antigo ou página do zero). */
export function ensureBuilderKit(doc: Document): boolean {
  let added = false;
  if (!doc.getElementById(BUILDER_STYLE_ID)) {
    const st = doc.createElement("style");
    st.id = BUILDER_STYLE_ID;
    // Em modelo pronto entram só variáveis e componentes: o visual base do modelo fica como está
    st.textContent = `${BUILDER_VARS}\n${BUILDER_COMPONENTS}`;
    doc.head.appendChild(st);
    if (!doc.querySelector(`link[href*="Plus+Jakarta+Sans"]`)) {
      const link = doc.createElement("link");
      link.rel = "stylesheet";
      link.href = FONTS_LINK;
      doc.head.appendChild(link);
    }
    added = true;
  }
  if (!doc.getElementById(BUILDER_SCRIPT_ID)) {
    const sc = doc.createElement("script");
    sc.id = BUILDER_SCRIPT_ID;
    sc.textContent = BUILDER_JS;
    doc.body.appendChild(sc);
    added = true;
  }
  return added;
}

/** Página em branco do construtor (menu, topo e rodapé). */
export function blankPage(sections: string): string {
  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Seu Negócio · Página</title>
<meta name="description" content="Descreva o seu negócio em uma frase.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="${FONTS_LINK}" rel="stylesheet">
<style id="${BUILDER_STYLE_ID}" data-kind="full">${BUILDER_CSS}</style>
</head>
<body>
${sections}
<script id="${BUILDER_SCRIPT_ID}">${BUILDER_JS}</script>
</body>
</html>`;
}
