import { lookup } from "node:dns/promises";
import http from "node:http";
import https from "node:https";
import { isIP, type LookupFunction } from "node:net";

/**
 * fetch para URLs digitadas pelo usuário (análise de site do cliente).
 * Só http/https em portas padrão, nada que resolva para rede interna
 * (localhost, 10/8, 172.16/12, 192.168/16, link-local, metadados da nuvem),
 * redirecionamentos conferidos um a um, tempo e tamanho limitados.
 */

function privateV4(ip: string): boolean {
  const [a, b] = ip.split(".").map(Number);
  if (!Number.isInteger(a) || !Number.isInteger(b)) return true; // não deu para ler: bloqueia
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

/** Expande um IPv6 (com :: e IPv4 embutido no fim) para 8 grupos de 16 bits, ou null. */
function v6Groups(ip: string): number[] | null {
  let s = ip.toLowerCase().split("%")[0]!;
  const tail = s.match(/(\d+\.\d+\.\d+\.\d+)$/);
  if (tail) {
    if (isIP(tail[1]!) !== 4) return null;
    const [a, b, c, d] = tail[1]!.split(".").map(Number) as [number, number, number, number];
    s = `${s.slice(0, -tail[1]!.length)}${((a << 8) | b).toString(16)}:${((c << 8) | d).toString(16)}`;
  }
  const halves = s.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] ? halves[0].split(":") : [];
  const rest = halves.length === 2 && halves[1] ? halves[1].split(":") : [];
  const fill = halves.length === 2 ? 8 - head.length - rest.length : 0;
  if (fill < 0) return null;
  const parts = [...head, ...Array(fill).fill("0"), ...rest];
  if (parts.length !== 8 || !parts.every((p) => /^[0-9a-f]{1,4}$/.test(p))) return null;
  return parts.map((p) => parseInt(p, 16));
}

/** Os 32 bits finais de um IPv6 como IPv4 pontuado. */
const lastV4 = (g: number[]) => `${g[6]! >> 8}.${g[6]! & 255}.${g[7]! >> 8}.${g[7]! & 255}`;

export function privateIp(ip: string): boolean {
  if (isIP(ip) === 4) return privateV4(ip);
  if (isIP(ip) !== 6) return true; // formato estranho: bloqueia
  const g = v6Groups(ip);
  if (!g) return true;
  const zeros = (n: number) => g.slice(0, n).every((x) => x === 0);
  // IPv4 mapeado (::ffff:a.b.c.d, inclusive na forma hexa ::ffff:7f00:1) e compatível (::a.b.c.d)
  if (zeros(5) && g[5] === 0xffff) return privateV4(lastV4(g));
  if (zeros(6)) return true; // ::, ::1 e o antigo ::a.b.c.d
  // NAT64 (64:ff9b::/96 e 64:ff9b:1::/48): o destino real é o IPv4 do fim
  if (g[0] === 0x64 && g[1] === 0xff9b) return g[2] === 1 || privateV4(lastV4(g));
  // 6to4 (2002::/16) embute um IPv4 nos grupos 1–2
  if (g[0] === 0x2002) return privateV4(`${g[1]! >> 8}.${g[1]! & 255}.${g[2]! >> 8}.${g[2]! & 255}`);
  const first = g[0]!;
  return (
    (first & 0xfe00) === 0xfc00 || // fc00::/7 única local
    (first & 0xffc0) === 0xfe80 || // fe80::/10 link-local
    (first & 0xffc0) === 0xfec0 || // fec0::/10 site-local (obsoleto)
    (first & 0xff00) === 0xff00 || // ff00::/8 multicast
    (first === 0x2001 && g[1] === 0x0db8) || // documentação
    first === 0x0100 // 100::/64 descarte
  );
}

export class FetchBlocked extends Error {}

/** Confere o que dá para conferir sem rede (esquema, porta, credenciais, nomes internos). */
function assertAllowedUrl(url: URL): void {
  if (url.protocol !== "http:" && url.protocol !== "https:") throw new FetchBlocked("Use um endereço http ou https");
  if (url.port && url.port !== "80" && url.port !== "443") throw new FetchBlocked("Porta não permitida");
  if (url.username || url.password) throw new FetchBlocked("Endereço com usuário/senha não é permitido");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) throw new FetchBlocked("Endereço interno não é permitido");
  if (isIP(host) && privateIp(host)) throw new FetchBlocked("Endereço interno não é permitido");
}

/**
 * lookup usado na própria conexão: o IP conferido é o IP conectado.
 * (Conferir com dns.lookup e depois deixar o fetch resolver de novo abre brecha para DNS rebinding.)
 */
const safeLookup: LookupFunction = (hostname, options, callback) => {
  lookup(hostname, { all: true, verbatim: true })
    .then((addrs) => {
      if (!addrs.length || addrs.some((a) => privateIp(a.address))) {
        throw new FetchBlocked("Endereço interno não é permitido");
      }
      if (options.all) callback(null, addrs);
      else callback(null, addrs[0]!.address, addrs[0]!.family);
    })
    .catch((e: Error) => callback(e as NodeJS.ErrnoException, "", 0));
};

export type SafeResponse = { url: string; status: number; contentType: string; body: Buffer };

type Hop = { status: number; location: string | null; contentType: string; body: Buffer };

function requestOnce(
  url: URL,
  opts: { maxBytes: number; timeoutMs: number; accept: string; userAgent: string },
): Promise<Hop> {
  return new Promise((resolve, reject) => {
    const mod = url.protocol === "https:" ? https : http;
    const req = mod.request(
      url,
      {
        method: "GET",
        lookup: safeLookup,
        timeout: opts.timeoutMs,
        headers: {
          "User-Agent": opts.userAgent,
          Accept: opts.accept,
          "Accept-Encoding": "identity",
        },
      },
      (res) => {
        const status = res.statusCode ?? 0;
        const location = typeof res.headers.location === "string" ? res.headers.location : null;
        const contentType = String(res.headers["content-type"] ?? "");
        if (status >= 300 && status < 400) {
          res.resume();
          resolve({ status, location, contentType, body: Buffer.alloc(0) });
          return;
        }
        const chunks: Buffer[] = [];
        let size = 0;
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          resolve({ status, location, contentType, body: Buffer.concat(chunks) });
        };
        res.on("data", (chunk: Buffer) => {
          if (done) return;
          size += chunk.length;
          if (size > opts.maxBytes) {
            const room = opts.maxBytes - (size - chunk.length);
            if (room > 0) chunks.push(chunk.subarray(0, room));
            finish();
            res.destroy();
            return;
          }
          chunks.push(chunk);
        });
        res.on("end", finish);
        res.on("error", (e) => (done ? undefined : reject(e)));
      },
    );
    const timer = setTimeout(() => req.destroy(new Error("Tempo esgotado")), opts.timeoutMs);
    req.on("timeout", () => req.destroy(new Error("Tempo esgotado")));
    req.on("error", reject);
    req.on("close", () => clearTimeout(timer));
    req.end();
  });
}

export async function safeFetch(
  raw: string,
  opts: { maxBytes?: number; timeoutMs?: number; accept?: string; userAgent?: string } = {},
): Promise<SafeResponse> {
  const o = {
    maxBytes: opts.maxBytes ?? 1_500_000,
    timeoutMs: opts.timeoutMs ?? 8000,
    accept: opts.accept ?? "text/html,application/xhtml+xml,text/css,*/*;q=0.5",
    userAgent: opts.userAgent ?? "Mozilla/5.0 (compatible; DevBossleBrandKit/1.0)",
  };
  let url = new URL(raw);
  for (let hop = 0; hop < 4; hop += 1) {
    assertAllowedUrl(url);
    const r = await requestOnce(url, o);
    if (r.status >= 300 && r.status < 400) {
      if (!r.location) throw new Error("Redirecionamento sem destino");
      url = new URL(r.location, url);
      continue;
    }
    return { url: url.href, status: r.status, contentType: r.contentType, body: r.body };
  }
  throw new Error("Redirecionamentos demais");
}
