import { useCallback, useEffect, useRef, useState } from "react";
import type { OrcamentoClient } from "../../../types/orcamentos";
import { appRoot } from "../panelStyles";
import Editor from "./Editor";
import PreviewWindow from "./PreviewWindow";

/** Editor ou prévia em janela própria (?site=<id>&view=editor|preview). */
export default function SiteWindow({ id, view, clients }: { id: string; view: string; clients: OrcamentoClient[] }) {
  const [toast, setToast] = useState("");
  const timer = useRef<number | undefined>(undefined);
  const showToast = useCallback((m: string) => {
    setToast(m);
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setToast(""), 3200);
  }, []);

  useEffect(() => {
    if (view === "editor") document.title = "Editor de site · .dev Bossle";
  }, [view]);

  if (view === "preview") return <PreviewWindow id={id} />;

  return (
    <div className={appRoot}>
      <main className="mx-auto max-w-[1800px] px-3 py-3 sm:px-5 sm:py-4">
        <Editor
          id={id}
          standalone
          clients={clients}
          showToast={showToast}
          onClose={() => {
            window.close();
            // Se a aba não foi aberta por script, o navegador não deixa fechar: volta ao painel
            window.setTimeout(() => (window.location.href = window.location.pathname), 150);
          }}
        />
      </main>
      {toast ? (
        <div role="status" aria-live="polite" className="adm-pop fixed bottom-6 left-1/2 z-[100] -translate-x-1/2 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-canvas shadow-float">
          {toast}
        </div>
      ) : null}
    </div>
  );
}
