/** Chamada genérica ao Gemini com resposta em JSON validada por esquema. */

export const geminiConfigured = () => Boolean(process.env.GEMINI_API_KEY?.trim());

export type GeminiPart = { text: string } | { inlineData: { mimeType: string; data: string } };

type GeminiResponse = {
  candidates?: { finishReason?: string; content?: { parts?: { text?: string }[] } }[];
  promptFeedback?: { blockReason?: string };
  error?: { message?: string };
};

export async function geminiJson<T>(opts: {
  system: string;
  parts: GeminiPart[];
  schema: Record<string, unknown>;
  temperature?: number;
  timeoutMs?: number;
}): Promise<T> {
  const key = process.env.GEMINI_API_KEY?.trim();
  if (!key) throw new Error("GEMINI_API_KEY não definida");
  const model = (process.env.GEMINI_MODEL?.trim() || "gemini-2.5-flash").replace(/^models\//, "");

  const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: "user", parts: opts.parts }],
      generationConfig: {
        responseMimeType: "application/json",
        responseSchema: opts.schema,
        temperature: opts.temperature ?? 0.3,
        maxOutputTokens: 4096,
      },
    }),
    signal: AbortSignal.timeout(opts.timeoutMs ?? 45_000),
  });

  const data = (await res.json().catch(() => ({}))) as GeminiResponse;
  if (!res.ok) {
    if (res.status === 429) throw new Error("Limite do Gemini atingido; tente em alguns minutos");
    throw new Error(`Erro do Gemini (${res.status}): ${data.error?.message ?? "sem detalhes"}`.slice(0, 300));
  }
  if (data.promptFeedback?.blockReason) throw new Error(`O Gemini bloqueou a análise (${data.promptFeedback.blockReason})`);
  const text = (data.candidates?.[0]?.content?.parts ?? []).map((p) => p.text ?? "").join("").trim();
  if (!text) throw new Error("O Gemini não devolveu resposta");
  return JSON.parse(text) as T;
}
