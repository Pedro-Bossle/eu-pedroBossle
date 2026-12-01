import { useEffect, useRef, useState } from "react";
import { tabItem, tabList } from "../panelStyles";
import { openSiteChannel, type SiteMsg } from "./channel";
import { getDraft, saveDraft, type SiteDraft } from "./drafts";
import { DEVICE_W, type Device } from "./shared";
import {
  cleanInnerHtml,
  clearEditorMarks,
  frameLeftTemplate,
  markSelected,
  safeFragmentHtml,
  wireFrame,
} from "./frame";
import {
  annotate,
  byId,
  parseHtml,
  previewHtml,
  serialize,
  writeFontLink,
  writeOverrides,
} from "./templateDoc";

/**
 * Janela de prévia ao vivo (para um segundo monitor). Recebe as mudanças do
 * editor na hora; clicar seleciona no editor e textos podem ser editados aqui.
 * Sem editor aberto, as edições de texto são salvas direto no rascunho.
 */
export default function PreviewWindow({ id }: { id: string }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  const srcRef = useRef<Document | null>(null);
  const draftRef = useRef<SiteDraft | null>(null);
  const chan = useRef<ReturnType<typeof openSiteChannel> | null>(null);
  const scrollRef = useRef(0);
  const modeRef = useRef<"edit" | "browse">("edit");
  const onMsgRef = useRef<(m: SiteMsg) => void>(() => {});
  const [srcdoc, setSrcdoc] = useState("");
  const [name, setName] = useState("");
  const [mode, setMode] = useState<"edit" | "browse">("edit");
  const [device, setDevice] = useState<Device>("desktop");
  const [editor, setEditor] = useState<"waiting" | "on" | "off">("waiting");
  const editorRef = useRef(editor);
  useEffect(() => {
    editorRef.current = editor;
  }, [editor]);
  const [bar, setBar] = useState(true);

  const frameDoc = () => frameRef.current?.contentDocument ?? null;

  const show = (doc: Document) => {
    srcRef.current = doc;
    scrollRef.current =
      frameRef.current?.contentWindow?.scrollY ?? scrollRef.current;
    setSrcdoc(previewHtml(doc));
  };

  useEffect(() => {
    document.title = "Prévia ao vivo";
    getDraft(id).then((d) => {
      if (!d || srcRef.current) return;
      draftRef.current = d;
      setName(d.name);
      document.title = `Prévia · ${d.name}`;
      const doc = parseHtml(d.html);
      annotate(doc);
      show(doc);
    });
    const c = openSiteChannel(id, "preview", (m, role) => {
      if (role === "editor") setEditor(m.t === "editor-closed" ? "off" : "on");
      onMsgRef.current(m);
    });
    chan.current = c;
    c.post({ t: "hello" });
    const t = window.setTimeout(
      () => setEditor((s) => (s === "waiting" ? "off" : s)),
      1500,
    );
    return () => {
      window.clearTimeout(t);
      c.close();
    };
  }, [id]);

  useEffect(() => {
    modeRef.current = mode;
    clearEditorMarks(frameDoc(), mode === "browse");
  }, [mode]);

  useEffect(() => {
    onMsgRef.current = (m) => {
      if (m.t === "doc") show(parseHtml(m.html));
      else if (m.t === "vars") {
        for (const d of [srcRef.current, frameDoc()]) {
          if (!d) continue;
          writeOverrides(d, m.overrides);
          writeFontLink(d, m.families);
        }
      } else if (m.t === "select") {
        const d = frameDoc();
        const el = m.id && d ? byId(d, m.id) : null;
        markSelected(d, el);
        el?.scrollIntoView({ block: "center", behavior: "smooth" });
      }
    };
  });

  const onLoad = () => {
    const w = frameRef.current?.contentWindow;
    if (frameLeftTemplate(w)) {
      if (srcRef.current) setSrcdoc(`${previewHtml(srcRef.current)}<!-- ${Date.now()} -->`);
      return;
    }
    const d = frameDoc();
    if (!d || !w) return;
    if (scrollRef.current) w.scrollTo(0, scrollRef.current);
    wireFrame(d, {
      editing: () => modeRef.current === "edit",
      onSelect: (el) =>
        chan.current?.post({ t: "select", id: el.getAttribute("data-de") }),
      onInput: () => {},
      onCommit: (el) => {
        const sid = el.getAttribute("data-de");
        const src = srcRef.current;
        if (!sid || !src) return;
        const html = cleanInnerHtml(el);
        const target = byId(src, sid);
        if (target) target.innerHTML = safeFragmentHtml(src, html);
        chan.current?.post({ t: "text", id: sid, html });
        // Sem editor aberto: salva direto
        if (editorRef.current !== "on" && draftRef.current) {
          const next = {
            ...draftRef.current,
            html: serialize(src),
            updatedAt: new Date().toISOString(),
          };
          draftRef.current = next;
          void saveDraft(next);
        }
      },
    });
  };

  return (
    <div className="adm fixed inset-0 flex flex-col bg-canvas text-ink">
      {bar ? (
        <div className="flex flex-wrap items-center gap-2 border-b border-line bg-surface px-3 py-2 text-sm">
          <span className="min-w-0 truncate font-medium">
            {name || "Prévia"}
          </span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs ${editor === "on" ? "bg-accent/10 text-accent-text" : "bg-sunken text-muted"}`}
          >
            {editor === "on"
              ? "Ao vivo com o editor"
              : editor === "waiting"
                ? "Conectando…"
                : "Editor fechado: textos salvos direto"}
          </span>
          <span className="ml-auto flex flex-wrap gap-2">
            <span className={tabList} role="group" aria-label="Modo">
              <button
                type="button"
                className={tabItem(mode === "edit")}
                aria-pressed={mode === "edit"}
                onClick={() => setMode("edit")}
              >
                Editar
              </button>
              <button
                type="button"
                className={tabItem(mode === "browse")}
                aria-pressed={mode === "browse"}
                onClick={() => setMode("browse")}
              >
                Navegar
              </button>
            </span>
            <span className={tabList} role="group" aria-label="Tamanho">
              {(Object.keys(DEVICE_W) as Device[]).map((dv) => (
                <button
                  key={dv}
                  type="button"
                  className={tabItem(device === dv)}
                  aria-pressed={device === dv}
                  onClick={() => setDevice(dv)}
                >
                  {dv === "desktop"
                    ? "Computador"
                    : dv === "tablet"
                      ? "Tablet"
                      : "Celular"}
                </button>
              ))}
            </span>
            <button
              type="button"
              className={tabItem(false)}
              onClick={() => setBar(false)}
              title="Esconder a barra (tela cheia)"
            >
              Esconder barra
            </button>
          </span>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setBar(true)}
          className="fixed top-2 right-2 z-10 rounded-full bg-ink/70 px-3 py-1 text-xs font-medium text-canvas opacity-30 transition-opacity hover:opacity-100"
        >
          Mostrar barra
        </button>
      )}
      <div className="relative min-h-0 flex-1 overflow-auto bg-sunken/50">
        <iframe
          ref={frameRef}
          title="Prévia ao vivo do site"
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-modals"
          srcDoc={srcdoc}
          onLoad={onLoad}
          className="mx-auto block h-full bg-white transition-[width] duration-300"
          style={{ width: DEVICE_W[device], maxWidth: "100%" }}
        />
      </div>
    </div>
  );
}
