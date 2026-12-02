/**
 * Eventos de conversão (clique no WhatsApp, diagnóstico, calculadora…).
 * Manda para o Google Analytics (gtag), Meta Pixel (fbq) e dataLayer se existirem;
 * sem nenhum configurado, não faz nada.
 */
type W = Window & { gtag?: (...a: unknown[]) => void; fbq?: (...a: unknown[]) => void; dataLayer?: unknown[] };

export function track(event: string, params: Record<string, string | number> = {}) {
  const w = window as W;
  try {
    w.gtag?.("event", event, params);
    if (event.startsWith("lead") || event === "whatsapp_click") w.fbq?.("track", "Lead", params);
    w.dataLayer?.push({ event, ...params });
  } catch {
    /* rastreio nunca quebra o site */
  }
}

/** Carrega o Google Analytics 4 quando VITE_GA_ID estiver configurado. */
export function loadAnalytics() {
  const id = import.meta.env.VITE_GA_ID as string | undefined;
  const w = window as W;
  if (!id || w.gtag || !/^G-[A-Z0-9]+$/.test(id)) return;
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
  document.head.appendChild(s);
  w.dataLayer = w.dataLayer || [];
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", id);
}
