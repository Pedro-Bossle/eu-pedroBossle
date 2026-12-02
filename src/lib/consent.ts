/** Consentimento de cookies (LGPD + Consent Mode v2 do Google). */
export type Consent = "granted" | "denied";
const KEY = "devbossle-consent";
export const OPEN_CONSENT = "cookies:open";

export function getConsent(): Consent | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "granted" || v === "denied" ? v : null;
  } catch {
    return null;
  }
}

export function setConsent(v: Consent) {
  try {
    localStorage.setItem(KEY, v);
  } catch {
    /* sem armazenamento: vale só nesta visita */
  }
  const w = window as Window & { gtag?: (...a: unknown[]) => void };
  // Só medição de visitas; publicidade continua sempre negada (o site não usa anúncios)
  w.gtag?.("consent", "update", { analytics_storage: v });
}
