/** Chamada genérica ao Gemini com resposta em JSON validada por esquema. */

export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY?.trim());

export type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
};

/** Erro com o status HTTP do Gemini (para decidir se vale tentar de novo). */
class GeminiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Modelos a tentar, em ordem: GEMINI_MODEL, depois os reservas
 * (GEMINI_FALLBACK_MODELS separados por vírgula, ou Flash Lite e 2.5 Flash).
 */
function modelChain(): string[] {
  // Sem GEMINI_MODEL: o apelido "latest" aponta sempre para o Flash mais novo
  const main = (process.env.GEMINI_MODEL?.trim() || "gemini-flash-latest").replace(/^models\//, "");
  const fallback = (process.env.GEMINI_FALLBACK_MODELS ?? "gemini-flash-lite-latest,gemini-2.5-flash")
    .split(",")
    .map((m) => m.trim().replace(/^models\//, ""))
    .filter(Boolean);
  return [...new Set([main, ...fallback])];
}

async function callOnce<T>(model: string, key: string, body: string, timeoutMs: number): Promise<T> {
  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const data = (await res.json().catch(() => ({}))) as GeminiResponse;
  if (!res.ok) {
    if (res.status === 429) throw new GeminiError("Limite do Gemini atingido; tente em alguns minutos", 429);
    if (res.status === 503 || res.status === 500) throw new GeminiError("O Gemini está sobrecarregado agora; tente de novo em instantes", res.status);
    throw new GeminiError(`Erro do Gemini (${res.status}): ${data.error?.message ?? "sem detalhes"}`.slice(0, 300), res.status);
  }
  if (data.promptFeedback?.blockReason) throw new GeminiError(`O Gemini bloqueou a análise (${data.promptFeedback.blockReason})`, 400);
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) throw new GeminiError("O Gemini não devolveu resposta", 502);
  return JSON.parse(text) as T;
}

/**
 * Chama o Gemini com resposta JSON. Sobrecarga (503/500) e respostas vazias
 * tentam de novo com espera curta e depois passam para o modelo reserva;
 * 404 (modelo inexistente) também passa para o reserva. Tudo dentro de ~50 s.
 */
export async function geminiJson<T>(opts: {
  system: string;
  parts: GeminiPart[];
  schema: Record<string, unknown>;
  temperature?: number;
  timeoutMs?: number;
}): Promise<T> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("GEMINI_API_KEY não definida");
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: "user", parts: opts.parts }],
    generationConfig: {
      responseMimeType: "application/json",
      responseSchema: opts.schema,
      temperature: opts.temperature ?? 0.3,
      maxOutputTokens: 4096,
    },
  });

  const deadline = Date.now() + (opts.timeoutMs ?? 50_000);
  let last: unknown = null;
  for (const model of modelChain()) {
    for (let attempt = 0; attempt < 2; attempt += 1) {
      const left = deadline - Date.now();
      if (left < 4000) break;
      try {
        return await callOnce<T>(model, key, body, Math.min(left, 25_000));
      } catch (e) {
        last = e;
        const status = e instanceof GeminiError ? e.status : 0;
        const timeout = e instanceof DOMException && (e.name === "TimeoutError" || e.name === "AbortError");
        const retrySame = status === 503 || status === 500 || status === 502 || e instanceof SyntaxError;
        const nextModel = retrySame || timeout || status === 404 || status === 429;
        if (!nextModel) throw e;
        if (!retrySame || attempt === 1) break; // passa para o próximo modelo
        await sleep(1200);
      }
    }
  }
  if (last instanceof DOMException) throw new Error("O Gemini demorou demais para responder; tente de novo");
  if (last instanceof SyntaxError) throw new Error("O Gemini devolveu uma resposta que não consegui ler; tente de novo");
  throw last instanceof Error ? last : new Error("Falha no Gemini");
}
