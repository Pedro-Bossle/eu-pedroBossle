import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import "./index.css";
import App from "./App.tsx";
import { installChunkReload } from "./lib/lazyRetry";

// Aba aberta antes de um deploy: recarrega sozinha quando um arquivo antigo não existe mais
installChunkReload();
import { LanguageProvider } from "./i18n/LanguageContext";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </StrictMode>,
);
