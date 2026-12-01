/**
 * Sincronia entre janelas do mesmo site (editor em outra aba, prévia num segundo
 * monitor). Usa BroadcastChannel: só funciona entre abas do mesmo navegador.
 */

export type SiteMsg =
  | { t: "hello" }
  | { t: "doc"; html: string }
  | { t: "vars"; overrides: Record<string, string>; families: string[] }
  | { t: "select"; id: string | null }
  | { t: "text"; id: string; html: string }
  | { t: "editor-closed" };

type Envelope = { from: string; role: "editor" | "preview"; msg: SiteMsg };

export function openSiteChannel(siteId: string, role: Envelope["role"], onMsg: (msg: SiteMsg, role: Envelope["role"]) => void) {
  if (typeof BroadcastChannel === "undefined") return { post: () => {}, close: () => {} };
  const me = Math.random().toString(36).slice(2);
  const ch = new BroadcastChannel(`devbossle-site-${siteId}`);
  ch.onmessage = (e: MessageEvent<Envelope>) => {
    if (!e.data || e.data.from === me) return;
    onMsg(e.data.msg, e.data.role);
  };
  return {
    post: (msg: SiteMsg) => ch.postMessage({ from: me, role, msg } satisfies Envelope),
    close: () => ch.close(),
  };
}

export const editorUrl = (id: string) => `${location.pathname.replace(/\/$/, "")}?site=${encodeURIComponent(id)}&view=editor`;
export const previewUrl = (id: string) => `${location.pathname.replace(/\/$/, "")}?site=${encodeURIComponent(id)}&view=preview`;
