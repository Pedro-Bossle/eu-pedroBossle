import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

/** Contêiner do Google Tag Manager do site (público: aparece no HTML de qualquer forma). */
const DEFAULT_GTM_ID = "GTM-MVPLCG88";

/**
 * Google Tag Manager (e/ou GA4 direto) no HTML, para buscadores e para o
 * diagnóstico enxergarem. VITE_GTM_ID troca o contêiner; VITE_GA_ID é opcional.
 */
function analyticsTag(mode: string): Plugin {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const gtm = env.VITE_GTM_ID ?? DEFAULT_GTM_ID;
  const ga = env.VITE_GA_ID ?? "";
  return {
    name: "devbossle-analytics",
    transformIndexHtml(html) {
      if (!/^GTM-[A-Z0-9]+$/.test(gtm) && !/^G-[A-Z0-9]+$/.test(ga)) return html;
      // Consent Mode v2: tudo negado até a pessoa aceitar no aviso de cookies
      // (sem aceite o GA4 manda só sinais anônimos, sem cookies). Lê a escolha salva.
      let head = `<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}var c=null;try{c=localStorage.getItem("devbossle-consent")}catch(e){}gtag("consent","default",{ad_storage:"denied",ad_user_data:"denied",ad_personalization:"denied",analytics_storage:c==="granted"?"granted":"denied",wait_for_update:500});gtag("set","ads_data_redaction",true);</script>`;
      let body = "";
      if (/^GTM-[A-Z0-9]+$/.test(gtm)) {
        // Fora do painel (orcamentos.* ou /orcamentos): quem publica no contêiner do GTM
        // não pode rodar script na sessão do admin (dados bancários, clientes)
        head += `<script>(function(w,d,s,l,i){var h=location.hostname,p=location.pathname;if(h.indexOf('orcamentos.')===0||p==='/orcamentos'||p.indexOf('/orcamentos/')===0)return;w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');</script>`;
        body += `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
      }
      if (/^G-[A-Z0-9]+$/.test(ga)) {
        head += `<script>(function(){var h=location.hostname,p=location.pathname;if(h.indexOf('orcamentos.')===0||p==='/orcamentos'||p.indexOf('/orcamentos/')===0)return;var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${ga}';document.head.appendChild(s);gtag("js",new Date());gtag("config","${ga}");})();</script>`;
      }
      // Depois do <meta charset> e viewport (charset precisa ficar no começo do arquivo)
      const anchor = /<meta name="viewport"[^>]*>/;
      const withHead = anchor.test(html) ? html.replace(anchor, (m) => `${m}\n    ${head}`) : html.replace("</head>", `${head}\n  </head>`);
      return withHead.replace("<body>", `<body>\n    ${body}`);
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), analyticsTag(mode)],
  base: "/",
  build: {
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (!id.includes("node_modules")) return;
          if (id.includes("lenis")) return "lenis";
          if (
            id.includes("react-dom") ||
            id.includes("react-router") ||
            id.includes(`${"node_modules"}/react/`)
          ) {
            return "react-vendor";
          }
        },
      },
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://127.0.0.1:3000",
        changeOrigin: true,
      },
    },
  },
}));
