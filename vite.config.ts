import { defineConfig, loadEnv, type Plugin } from "vite";

/**
 * Google Analytics 4 direto no HTML quando VITE_GA_ID estiver configurado
 * (aparece para buscadores e para o diagnóstico; o site não depende disso).
 */
function analyticsTag(mode: string): Plugin {
  const id = loadEnv(mode, process.cwd(), "VITE_").VITE_GA_ID ?? "";
  return {
    name: "devbossle-analytics",
    transformIndexHtml(html) {
      if (!/^G-[A-Z0-9]+$/.test(id)) return html;
      const tag = `<script async src="https://www.googletagmanager.com/gtag/js?id=${id}"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag("js",new Date());gtag("config","${id}");</script>`;
      return html.replace("</head>", `${tag}\n  </head>`);
    },
  };
}
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// https://vite.dev/config/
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
