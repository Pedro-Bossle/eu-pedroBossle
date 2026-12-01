import { btnSm } from "../../panelStyles";

export type ItemColorValues = {
  color: string;
  background: string;
  border: string;
  radius: number | null;
  /** Cores que o item tem agora na tela (para o seletor começar nelas). */
  shownColor: string;
  shownBackground: string;
};

export type PaletteColor = { name: string; label: string; value: string };

const toHex = (v: string) => {
  const m = v.match(/rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/);
  if (m) return `#${[m[1], m[2], m[3]].map((n) => Number(n).toString(16).padStart(2, "0")).join("")}`;
  return /^#[0-9a-f]{6}$/i.test(v) ? v : "#000000";
};

/** Uma cor do item: seletor livre + cores da paleta do site + limpar. */
function ColorRow({
  label,
  value,
  shown,
  palette,
  onLive,
  onPick,
}: {
  label: string;
  value: string;
  shown: string;
  palette: PaletteColor[];
  onLive: (v: string) => void;
  onPick: (v: string | null) => void;
}) {
  const current = value || shown;
  return (
    <div className="grid grid-cols-1 gap-1.5">
      <div className="flex items-center gap-2">
        <span className="relative size-8 shrink-0 overflow-hidden rounded-lg border border-line bg-[repeating-conic-gradient(#0000000d_0_25%,transparent_0_50%)] bg-[length:10px_10px]">
          <span className="absolute inset-0" style={{ background: current }} />
          <input
            type="color"
            value={toHex(shown || "#000000")}
            onInput={(e) => onLive((e.target as HTMLInputElement).value)}
            onChange={(e) => onPick(e.target.value)}
            className="absolute inset-0 size-full cursor-pointer opacity-0"
            aria-label={`Escolher cor: ${label}`}
          />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm">{label}</span>
          <span className="block truncate font-mono text-[11px] text-faint">{value ? (value.startsWith("var(") ? "cor do site" : value) : "padrão do modelo"}</span>
        </span>
        {value ? (
          <button type="button" className="grid size-7 place-items-center rounded-md text-xs text-muted hover:bg-sunken" onClick={() => onPick(null)} title="Voltar ao padrão" aria-label={`Limpar ${label}`}>
            ✕
          </button>
        ) : null}
      </div>
      {palette.length ? (
        <div className="flex flex-wrap gap-1">
          {palette.map((p) => {
            const on = value === `var(${p.name})`;
            return (
              <button
                key={p.name}
                type="button"
                title={`${p.label} (acompanha a cor do site)`}
                aria-label={`${label}: ${p.label}`}
                aria-pressed={on}
                onClick={() => onPick(`var(${p.name})`)}
                className={`size-[22px] rounded-md border transition-transform hover:scale-110 ${on ? "border-ink ring-2 ring-accent/40" : "border-line"}`}
                style={{ background: p.value }}
              />
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** Cores e cantos de um item específico (não mexe nas cores gerais do site). */
/** Uma amostra por cor (o fundo e o texto sobre a principal costumam ser o mesmo branco). */
const uniqueColors = (list: PaletteColor[]) => {
  const seen = new Set<string>();
  return list.filter((p) => {
    const k = p.value.trim().toLowerCase();
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
};

export default function ItemColors({
  values,
  palette,
  isImage,
  onLive,
  onSet,
}: {
  values: ItemColorValues;
  palette: PaletteColor[];
  isImage: boolean;
  /** Muda só a prévia enquanto arrasta o seletor. */
  onLive: (prop: string, value: string) => void;
  /** Grava (null = tirar). */
  onSet: (props: Record<string, string | null>) => void;
}) {
  const any = values.color || values.background || values.border || values.radius !== null;
  palette = uniqueColors(palette);
  return (
    <div className="grid grid-cols-1 gap-3">
      {!isImage ? <ColorRow label="Texto" value={values.color} shown={values.shownColor} palette={palette} onLive={(v) => onLive("color", v)} onPick={(v) => onSet({ color: v })} /> : null}
      <ColorRow label="Fundo" value={values.background} shown={values.shownBackground} palette={palette} onLive={(v) => onLive("background-color", v)} onPick={(v) => onSet({ "background-color": v, "background-image": v ? "none" : null })} />
      <ColorRow
        label="Borda"
        value={values.border}
        shown={values.border || "#cccccc"}
        palette={palette}
        onLive={(v) => onLive("border-color", v)}
        onPick={(v) => onSet(v ? { "border-color": v, "border-style": "solid", "border-width": "2px" } : { "border-color": null, "border-style": null, "border-width": null })}
      />
      <div className="grid grid-cols-1 gap-1">
        <span className="flex justify-between text-xs text-muted">
          Cantos arredondados <b className="font-medium tabular-nums text-ink">{values.radius === null ? "padrão" : `${values.radius}px`}</b>
        </span>
        <input
          type="range"
          min={0}
          max={60}
          value={values.radius ?? 0}
          onInput={(e) => onLive("border-radius", `${(e.target as HTMLInputElement).value}px`)}
          onChange={(e) => onSet({ "border-radius": `${e.target.value}px`, overflow: Number(e.target.value) > 0 ? "hidden" : null })}
          className="w-full accent-emerald-700"
          aria-label="Cantos arredondados"
        />
      </div>
      {any ? (
        <button
          type="button"
          className={`${btnSm} justify-self-start`}
          onClick={() =>
            onSet({ color: null, "background-color": null, "background-image": null, "border-color": null, "border-style": null, "border-width": null, "border-radius": null, overflow: null })
          }
        >
          Voltar às cores do modelo
        </button>
      ) : null}
    </div>
  );
}
