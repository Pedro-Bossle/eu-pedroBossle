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
      let head = "";
      let body = "";
      if (/^GTM-[A-Z0-9]+$/.test(gtm)) {
        head += `<script>(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${gtm}');</script>`;
        body += `<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${gtm}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>`;
      }
      if (/^G-[A-Z0-9]+$/.test(ga)) {
        head += `<script async src="https://www.googletagmanager.com/gtag/js?id=${ga}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${ga}");</script>`;
      }
      if (!head) return html;
      return html.replace("<head>", `<head>\n    ${head}`).replace("<body>", `<body>\n    ${body}`);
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
