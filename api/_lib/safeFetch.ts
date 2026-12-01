import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/**
 * fetch para URLs digitadas pelo usuário (análise de site do cliente).
 * Só http/https em portas padrão, nada que resolva para rede interna
 * (localhost, 10/8, 172.16/12, 192.168/16, link-local, metadados da nuvem),
 * redirecionamentos conferidos um a um, tempo e tamanho limitados.
 */

function privateV4(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 100 && b >= 64 && b <= 127) ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 192 && b === 0) ||
    (a === 198 && (b === 18 || b === 19)) ||
    a >= 224
  );
}

function privateIp(ip: string): boolean {
  if (isIP(ip) === 4) return privateV4(ip);
  const v = ip.toLowerCase();
  if (v.startsWith("::ffff:")) return privateV4(v.slice(7));
  return v === "::" || v === "::1" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80") || v.startsWith("ff");
}

export class FetchBlocked extends Error {}

async function assertPublic(url: URL): Promise<void> {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new FetchBlocked("Use um endereço http ou https");
  if (url.port && url.port !== "80" && url.port !== "443") throw new FetchBlocked("Porta não permitida");
  if (url.username || url.password) throw new FetchBlocked("Endereço com usuário/senha não é permitido");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) throw new FetchBlocked("Endereço interno não é permitido");
  const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true, verbatim: true });
  if (!addrs.length || addrs.some((a) => privateIp(a.address))) throw new FetchBlocked("Endereço interno não é permitido");
}

export type SafeResponse = { url: string; status: number; contentType: string; body: Buffer };

export async function safeFetch(
  raw: string,
  opts: { maxBytes?: number; timeoutMs?: number; accept?: string; userAgent?: string } = {},
): Promise<SafeResponse> {
  const maxBytes = opts.maxBytes ?? 1_500_000;
  let url = new URL(raw);
  for (let hop = 0; hop < 4; hop += 1) {
    await assertPublic(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(opts.timeoutMs ?? 8000),
      headers: {
        "User-Agent": opts.userAgent ?? "Mozilla/5.0 (compatible; DevBossleBrandKit/1.0)",
        Accept: opts.accept ?? "text/html,application/xhtml+xml,text/css,*/*;q=0.5",
      },
    });
    if (res.status >= 300 && res.status < 400) {
      const loc = res.headers.get("location");
      if (!loc) throw new Error("Redirecionamento sem destino");
      url = new URL(loc, url);
      continue;
    }
    const reader = res.body?.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    if (reader) {
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > maxBytes) {
          await reader.cancel();
          break;
        }
        chunks.push(value);
      }
    }
    return {
      url: url.href,
      status: res.status,
      contentType: res.headers.get("content-type") ?? "",
      body: Buffer.concat(chunks),
    };
  }
  throw new Error("Redirecionamentos demais");
}
