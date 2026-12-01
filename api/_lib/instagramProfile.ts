import { safeFetch } from "./safeFetch.js";

/** @perfil, instagram.com/perfil ou link de post/reel → nome do perfil. */
export function instagramUser(raw: string): string | null {
  const s = raw.trim();
  const at = s.match(/^@([\w.]{1,30})$/);
  if (at) return at[1];
  const m = s.match(/^(?:https?:\/\/)?(?:www\.|m\.)?instagram\.com\/([\w.]{1,30})\/?(?:[?#].*)?$/i);
  if (m && !/^(p|reel|reels|stories|explore|accounts)$/i.test(m[1])) return m[1];
  return null;
}

export const IG_BLOCKED =
  "O Instagram não deixou ler esse perfil automaticamente. Abra o perfil, tire um print (com a foto e alguns posts) e cole aqui com Ctrl+V.";

/**
 * Instagram não entrega a página para robôs comuns, mas entrega a prévia de link
 * (og:title, og:description, og:image) para o leitor de links do Facebook.
 * A foto do perfil costuma ser o logo: vira logo e base das cores.
 */
export async function readInstagram(user: string) {
  const url = `https://www.instagram.com/${user}/`;
  const page = await safeFetch(url, {
    maxBytes: 800_000,
    timeoutMs: 8000,
    userAgent: "facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)",
  });
  if (page.status !== 200 || !/html/i.test(page.contentType)) return null;
  const html = page.body.toString("utf8");
  const meta = (key: string) => {
    const tag = (html.match(/<meta\b[^>]*>/gi) ?? []).find((m) => new RegExp(`property\\s*=\\s*["']og:${key}["']`, "i").test(m));
    const v = tag?.match(/content\s*=\s*["']([^"']*)["']/i)?.[1] ?? "";
    return v.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&#064;/g, "@");
  };
  const image = meta("image");
  if (!image) return null;
  const title = meta("title").replace(/\s*•\s*Instagram.*$/i, "").replace(/\s*\(@[\w.]+\).*$/, "").trim();
  return { url, title: title || user, description: meta("description").slice(0, 300), image };
}
