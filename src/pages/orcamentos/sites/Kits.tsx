import { useEffect, useState } from "react";
import { orcamentosApi } from "../../../lib/orcamentos/api";
import type { BrandAnalysis, BrandKit, BrandKitDraft, KitColors, OrcamentoClient } from "../../../types/orcamentos";
import { btn, btnPrimary, btnSm, inputClass, labelClass } from "../panelStyles";
import Select from "../ui/Select";
import Sheet from "../ui/Sheet";
import { ROLES, ROLE_LABEL, imagePalette, inkOn, paletteToKit } from "./brand";
import { fontOptions, loadFonts } from "./fonts";
import { imageToDataUrl } from "./templateDoc";


/** Faixa de cores do kit (miniatura). */
export function KitSwatches({ kit, size = "md" }: { kit: Pick<BrandKit, "colors">; size?: "sm" | "md" }) {
  const s = size === "sm" ? "h-5" : "h-8";
  return (
    <span className={`flex w-full overflow-hidden rounded-lg border border-line ${s}`} aria-hidden>
      {ROLES.map((r) => (kit.colors[r] ? <span key={r} className="flex-1" style={{ background: kit.colors[r] }} /> : null))}
    </span>
  );
}

const fileToDataUrl = (f: Blob) =>
  new Promise<string>((ok, fail) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = () => fail(r.error);
    r.readAsDataURL(f);
  });

/** Formulário do kit, com análise por site ou print (Gemini quando configurado). */
export function KitSheet({
  initial,
  clients,
  onClose,
  onSaved,
  showToast,
}: {
  initial: BrandKitDraft;
  clients: OrcamentoClient[];
  onClose: () => void;
  onSaved: (kit: BrandKit) => void;
  showToast: (m: string) => void;
}) {
  const [kit, setKit] = useState<BrandKitDraft>(initial);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState<"" | "url" | "image" | "save">("");
  const [result, setResult] = useState<{ how: string; failed: boolean; mood?: string; notes?: string; palette?: string[]; fonts?: string; fontsNote?: string } | null>(null);
  const [last, setLast] = useState<{ url: string } | { file: Blob } | null>(null);
  const set = (patch: Partial<BrandKitDraft>) => setKit((k) => ({ ...k, ...patch }));
  const setColor = (r: keyof KitColors, v: string) => setKit((k) => ({ ...k, colors: { ...k.colors, [r]: v } }));

  useEffect(() => loadFonts([kit.fonts.display ?? "", kit.fonts.text ?? ""]), [kit.fonts.display, kit.fonts.text]);

  /** Junta o resultado da análise no formulário (sem apagar o que já foi preenchido à mão). */
  const applyAnalysis = (a: BrandAnalysis, palette: { hex: string; count: number }[], source: string) => {
    const local = palette.length ? paletteToKit(palette, a.extracted?.themeColor) : null;
    const colors = a.ai?.colors && Object.keys(a.ai.colors).length ? { ...local, ...a.ai.colors } : (local ?? kit.colors);
    // Só fontes que existem no Google Fonts (o servidor confere); senão mantém a do modelo
    const google = a.extracted?.googleFonts ?? [];
    const siteFont = (f?: string) => (f && google.includes(f) ? f : "");
    const fonts = {
      display: a.ai?.fonts.display || siteFont(a.extracted?.displayFont) || kit.fonts.display,
      text: a.ai?.fonts.text || siteFont(a.extracted?.textFont) || kit.fonts.text,
    };
    const missing = [a.extracted?.displayFont, a.extracted?.textFont].filter((f): f is string => Boolean(f) && !google.includes(f!));
    const guessedName = a.ai?.name || a.extracted?.title.split(/\s[·|–—-]\s/)[0] || "";
    setKit((k) => ({
      ...k,
      colors,
      fonts,
      logo: k.logo || a.logo,
      name: k.name || guessedName,
      business: k.business || guessedName,
      notes: k.notes || [a.ai?.mood, a.ai?.notes].filter(Boolean).join("\n"),
      source,
    }));
    setResult({
      how: a.ai
        ? "Kit montado pelo Gemini"
        : a.aiConfigured
          ? `Por enquanto, só a leitura das cores: ${a.aiError ?? "o Gemini não respondeu"}`
          : "Leitura automática das cores (sem GEMINI_API_KEY)",
      failed: a.aiConfigured && !a.ai,
      mood: a.ai?.mood,
      notes: a.ai?.notes,
      palette: palette.slice(0, 10).map((p) => p.hex),
      fonts: [fonts.display, fonts.text].filter(Boolean).join(" + "),
      fontsNote: missing.length
        ? `O site usa ${[...new Set(missing)].join(" e ")}, que não ${missing.length > 1 ? "estão" : "está"} no Google Fonts${a.ai ? "; o Gemini escolheu parecidas" : "; escolha uma parecida abaixo"}.`
        : "",
    });
  };

  const analyzeUrl = async () => {
    if (!url.trim()) return;
    setLast({ url: url.trim() });
    setBusy("url");
    try {
      const a = await orcamentosApi.analyzeBrand({ url: url.trim() });
      let palette = a.extracted?.colors ?? [];
      // Instagram (ou site sem CSS legível): as cores saem da foto do perfil/logo
      if (!palette.length && a.logo) {
        try {
          palette = await imagePalette(await (await fetch(a.logo)).blob());
        } catch {
          /* sem paleta: fica com o que o Gemini trouxer */
        }
      }
      applyAnalysis(a, palette, url.trim());
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao analisar o site");
    } finally {
      setBusy("");
    }
  };

  const analyzeImage = async (file: Blob) => {
    setLast({ file });
    setBusy("image");
    try {
      const palette = await imagePalette(file);
      // Reduz o print antes de enviar (limite de envio da Vercel)
      const data = await imageToDataUrl(file instanceof File ? file : new File([file], "print.png", { type: file.type }), 1400);
      let a: BrandAnalysis = { aiConfigured: false, ai: null, extracted: null, logo: "" };
      if (/^data:image\/(png|jpeg|webp)/.test(data)) {
        try {
          a = await orcamentosApi.analyzeBrand({ image: data });
        } catch (e) {
          a = { ...a, aiConfigured: true, aiError: e instanceof Error ? e.message : "falha no envio" };
        }
      }
      applyAnalysis(a, palette, "print");
    } catch {
      showToast("Não consegui ler essa imagem");
    } finally {
      setBusy("");
    }
  };

  const pick = (accept: string, then: (f: File) => void) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = accept;
    input.onchange = () => input.files?.[0] && then(input.files[0]);
    input.click();
  };

  const save = async () => {
    setBusy("save");
    try {
      const { kit: saved } = await orcamentosApi.saveSiteKit({ ...kit, name: kit.name.trim() || kit.business || "Kit sem nome" });
      showToast("Kit salvo");
      onSaved(saved);
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Falha ao salvar o kit");
    } finally {
      setBusy("");
    }
  };

  const fontOpts = fontOptions([kit.fonts.display ?? "", kit.fonts.text ?? ""]);

  return (
    <Sheet
      title={kit.id ? "Editar kit de marca" : "Novo kit de marca"}
      subtitle="Cores, fontes, logo e dados do negócio para aplicar em qualquer modelo"
      onClose={onClose}
      footer={
        <div className="flex justify-end gap-2">
          <button type="button" className={btn} onClick={onClose}>
            Cancelar
          </button>
          <button type="button" className={btnPrimary} disabled={busy === "save"} onClick={() => void save()}>
            {busy === "save" ? "Salvando…" : "Salvar kit"}
          </button>
        </div>
      }
    >
      <div
        className="grid grid-cols-1 gap-6"
        onPaste={(e) => {
          const file = Array.from(e.clipboardData.files).find((f) => f.type.startsWith("image/"));
          if (file) {
            e.preventDefault();
            void analyzeImage(file);
          }
        }}
      >
        {/* Análise */}
        <div className="grid grid-cols-1 gap-2 rounded-2xl border border-line bg-sunken/40 p-4">
          <p className="font-medium">Puxar a marca de um site ou print</p>
          <form
            className="flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              void analyzeUrl();
            }}
          >
            <input className={inputClass} value={url} onChange={(e) => setUrl(e.target.value)} placeholder="site-do-cliente.com.br ou @perfil do Instagram" aria-label="Endereço do site" />
            <button type="submit" className={btnSm} disabled={Boolean(busy) || !url.trim()}>
              {busy === "url" ? "Lendo…" : "Analisar"}
            </button>
          </form>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" className={btnSm} disabled={Boolean(busy)} onClick={() => pick("image/*", (f) => void analyzeImage(f))}>
              {busy === "image" ? "Analisando print…" : "Enviar print"}
            </button>
            <span className="text-xs text-faint">ou cole um print aqui (Ctrl+V)</span>
          </div>
          {result ? (
            <div className="mt-1 grid grid-cols-1 gap-1.5 text-sm">
              <p className={`text-xs font-medium ${result.failed ? "text-muted" : "text-accent-text"}`}>{result.how}</p>
              {result.failed && last ? (
                <button
                  type="button"
                  className={`${btnSm} justify-self-start`}
                  disabled={Boolean(busy)}
                  onClick={() => ("url" in last ? void analyzeUrl() : void analyzeImage(last.file))}
                >
                  {busy ? "Tentando…" : "Tentar o Gemini de novo"}
                </button>
              ) : null}
              {result.palette?.length ? (
                <span className="flex flex-wrap gap-1" title="Cores encontradas">
                  {result.palette.map((c) => (
                    <span key={c} className="size-5 rounded-md border border-line" style={{ background: c }} />
                  ))}
                </span>
              ) : null}
              {result.fonts ? <p className="text-xs text-muted">Fontes: {result.fonts}</p> : null}
              {result.fontsNote ? <p className="text-xs text-faint">{result.fontsNote}</p> : null}
              {result.mood ? <p className="text-muted">{result.mood}</p> : null}
            </div>
          ) : null}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="grid grid-cols-1 gap-1">
            <span className={labelClass}>Nome do kit</span>
            <input className={inputClass} value={kit.name} onChange={(e) => set({ name: e.target.value })} placeholder="Ex.: Pet Shop Bicho Feliz" />
          </label>
          <div className="grid grid-cols-1 gap-1">
            <span className={labelClass}>Cliente (opcional)</span>
            <Select
              ariaLabel="Cliente do kit"
              value={kit.clientId ?? ""}
              onChange={(v) => set({ clientId: v || null })}
              options={[{ value: "", label: "Nenhum" }, ...clients.map((c) => ({ value: c.id, label: c.name }))]}
            />
          </div>
        </div>

        {/* Cores */}
        <div className="grid grid-cols-1 gap-2">
          <p className={labelClass}>Cores</p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {ROLES.map((r) => {
              const v = kit.colors[r] ?? "";
              return (
                <label key={r} className="flex items-center gap-3 rounded-xl border border-line px-3 py-2">
                  <span className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-line" style={{ background: v || "transparent" }}>
                    <input
                      type="color"
                      value={/^#[0-9a-f]{6}$/i.test(v) ? v : "#888888"}
                      onChange={(e) => setColor(r, e.target.value)}
                      className="absolute inset-0 size-full cursor-pointer opacity-0"
                      aria-label={`Cor ${ROLE_LABEL[r]}`}
                    />
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm">{ROLE_LABEL[r]}</span>
                  <input
                    className="w-20 rounded-md border border-transparent bg-transparent px-1.5 py-1 text-right font-mono text-xs text-muted hover:border-line focus:border-accent focus:outline-none"
                    value={v}
                    onChange={(e) => setColor(r, e.target.value)}
                    placeholder="#000000"
                    aria-label={`Hex ${ROLE_LABEL[r]}`}
                  />
                </label>
              );
            })}
          </div>
          {kit.colors.background && kit.colors.text ? (
            <div className="rounded-xl border border-line p-4" style={{ background: kit.colors.background, color: kit.colors.text }}>
              <p style={{ fontFamily: kit.fonts.display ? `"${kit.fonts.display}"` : undefined }} className="text-xl font-bold">
                {kit.business || "Nome do negócio"}
              </p>
              <p style={{ color: kit.colors.muted, fontFamily: kit.fonts.text ? `"${kit.fonts.text}"` : undefined }} className="mt-1 text-sm">
                Prévia do kit com as cores e fontes escolhidas.
              </p>
              {kit.colors.primary ? (
                <span className="mt-3 inline-block rounded-lg px-3 py-1.5 text-sm font-semibold" style={{ background: kit.colors.primary, color: inkOn(kit.colors.primary) }}>
                  Botão principal
                </span>
              ) : null}
            </div>
          ) : null}
        </div>

        {/* Fontes */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="grid grid-cols-1 gap-1">
            <span className={labelClass}>Fonte dos títulos</span>
            <Select ariaLabel="Fonte dos títulos" value={kit.fonts.display ?? ""} placeholder="Manter a do modelo" onChange={(v) => set({ fonts: { ...kit.fonts, display: v } })} options={fontOpts} searchable creatable />
          </div>
          <div className="grid grid-cols-1 gap-1">
            <span className={labelClass}>Fonte dos textos</span>
            <Select ariaLabel="Fonte dos textos" value={kit.fonts.text ?? ""} placeholder="Manter a do modelo" onChange={(v) => set({ fonts: { ...kit.fonts, text: v } })} options={fontOpts} searchable creatable />
          </div>
        </div>

        {/* Logo e dados */}
        <div className="grid grid-cols-1 gap-2">
          <span className={labelClass}>Logo</span>
          <div className="flex items-center gap-3">
            <span className="grid h-16 w-28 shrink-0 place-items-center overflow-hidden rounded-xl border border-dashed border-line bg-[repeating-conic-gradient(#0000000d_0_25%,transparent_0_50%)] bg-[length:12px_12px]">
              {kit.logo ? <img src={kit.logo} alt="Logo do kit" className="max-h-14 max-w-24 object-contain" /> : <span className="text-xs text-faint">sem logo</span>}
            </span>
            <span className="flex flex-wrap gap-2">
              <button
                type="button"
                className={btnSm}
                onClick={() =>
                  pick("image/*", async (f) => set({ logo: f.type === "image/svg+xml" ? await fileToDataUrl(f) : await imageToDataUrl(f, 800) }))
                }
              >
                {kit.logo ? "Trocar logo" : "Enviar logo"}
              </button>
              {kit.logo ? (
                <button type="button" className={`${btnSm} text-danger`} onClick={() => set({ logo: "" })}>
                  Remover
                </button>
              ) : null}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="grid grid-cols-1 gap-1">
            <span className={labelClass}>Nome do negócio</span>
            <input className={inputClass} value={kit.business} onChange={(e) => set({ business: e.target.value })} placeholder="Substitui o nome do modelo" />
          </label>
          <label className="grid grid-cols-1 gap-1">
            <span className={labelClass}>WhatsApp</span>
            <input className={inputClass} value={kit.whatsapp} onChange={(e) => set({ whatsapp: e.target.value })} placeholder="(54) 99999-0000" inputMode="tel" />
          </label>
        </div>
        <label className="grid grid-cols-1 gap-1">
          <span className={labelClass}>Observações</span>
          <textarea className={`${inputClass} min-h-20`} value={kit.notes} onChange={(e) => set({ notes: e.target.value })} placeholder="Tom da marca, o que evitar…" />
        </label>
      </div>
    </Sheet>
  );
}

/** Lista de kits (galeria). */
export function KitList({
  kits,
  clients,
  onEdit,
  onDelete,
}: {
  kits: BrandKit[];
  clients: OrcamentoClient[];
  onEdit: (k: BrandKit) => void;
  onDelete: (k: BrandKit) => void;
}) {
  if (!kits.length) {
    return <p className="rounded-xl border border-dashed border-line px-4 py-6 text-center text-sm text-muted">Nenhum kit ainda. Crie um ou puxe do site/print do cliente.</p>;
  }
  return (
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-4">
      {kits.map((k) => (
        <li key={k.id} className="grid grid-cols-1 gap-2 rounded-xl border border-line bg-surface p-3">
          <button type="button" className="grid grid-cols-1 gap-2 text-left" onClick={() => onEdit(k)}>
            <span className="flex items-center gap-2">
              {k.logo ? <img src={k.logo} alt="" className="size-8 shrink-0 rounded-md border border-line object-contain" /> : null}
              <span className="min-w-0">
                <span className="block truncate font-medium">{k.name}</span>
                <span className="block truncate text-xs text-muted">
                  {[clients.find((c) => c.id === k.clientId)?.name, k.fonts.display].filter(Boolean).join(" · ") || "Kit de marca"}
                </span>
              </span>
            </span>
            <KitSwatches kit={k} size="sm" />
          </button>
          <button type="button" className={`${btnSm} justify-self-end text-danger`} onClick={() => onDelete(k)}>
            Excluir
          </button>
        </li>
      ))}
    </ul>
  );
}
