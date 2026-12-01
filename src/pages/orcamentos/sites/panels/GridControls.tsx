import { btnSm, btnPrimary } from "../../panelStyles";
import type { GridCell } from "../overlay";

type GridVars = { cols: number; rowH: number; gap: number };

function Stepper({ label, value, min, max, onChange, suffix = "" }: { label: string; value: number; min: number; max: number; onChange: (v: number) => void; suffix?: string }) {
  const set = (v: number) => onChange(Math.max(min, Math.min(max, v)));
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-xs text-muted">{label}</span>
      <span className="flex items-center overflow-hidden rounded-lg border border-line">
        <button type="button" className="grid size-8 place-items-center text-muted hover:bg-sunken" onClick={() => set(value - 1)} aria-label={`Diminuir ${label}`}>
          −
        </button>
        <span className="min-w-12 text-center text-sm tabular-nums">
          {value}
          {suffix}
        </span>
        <button type="button" className="grid size-8 place-items-center text-muted hover:bg-sunken" onClick={() => set(value + 1)} aria-label={`Aumentar ${label}`}>
          +
        </button>
      </span>
    </div>
  );
}

/**
 * Grade livre no painel Item:
 * - bloco comum com filhos → "Transformar em grade"
 * - grade → colunas, altura mínima das linhas, espaço e "tirar a grade"
 * - item dentro de grade → coluna/linha de início e quantas ocupa
 */
export default function GridControls({
  grid,
  inGrid,
  parentCols,
  container,
  onMake,
  onRemove,
  onVar,
  onPlace,
}: {
  grid: GridVars | null;
  inGrid: GridCell | null;
  parentCols: number;
  container: boolean;
  onMake: () => void;
  onRemove: () => void;
  onVar: (name: "--cols" | "--row-h" | "--gap", v: number) => void;
  onPlace: (p: GridCell | null) => void;
}) {
  if (!grid && !inGrid && !container) return null;
  const cell = inGrid ? { col: inGrid.col || 1, row: inGrid.row || 1, colSpan: inGrid.colSpan || 1, rowSpan: inGrid.rowSpan || 1 } : null;
  return (
    <div className="grid grid-cols-1 gap-3">
      {grid ? (
        <>
          <p className="rounded-lg bg-[#2f6fed]/8 px-3 py-2 text-xs text-muted">
            As linhas tracejadas mostram as células. Arraste qualquer item da página para uma célula; estique pelas bordas para ocupar mais
            colunas ou linhas. No celular a grade vira uma coluna.
          </p>
          <Stepper label="Colunas" value={grid.cols} min={1} max={12} onChange={(v) => onVar("--cols", v)} />
          <Stepper label="Altura mínima da linha" value={grid.rowH} min={40} max={600} suffix="px" onChange={(v) => onVar("--row-h", v)} />
          <Stepper label="Espaço entre células" value={grid.gap} min={0} max={80} suffix="px" onChange={(v) => onVar("--gap", v)} />
          <button type="button" className={`${btnSm} justify-self-start`} onClick={onRemove}>
            Tirar a grade
          </button>
        </>
      ) : container && !inGrid ? (
        <>
          <p className="text-xs text-muted">Transforme este bloco numa grade para posicionar os itens em colunas e linhas, com liberdade.</p>
          <button type="button" className={btnPrimary} onClick={onMake}>
            ▦ Transformar em grade
          </button>
        </>
      ) : null}

      {cell ? (
        <div className="grid grid-cols-1 gap-2 rounded-xl border border-line p-3">
          <p className="text-xs font-medium text-ink">Ocupar na grade</p>
          <div className="grid grid-cols-4 gap-1">
            {(
              [
                ["⅓", Math.max(1, Math.round(parentCols / 3))],
                ["Metade", Math.max(1, Math.round(parentCols / 2))],
                ["⅔", Math.max(1, Math.round((parentCols * 2) / 3))],
                ["Inteira", parentCols],
              ] as const
            ).map(([label, n]) => {
              const on = cell.colSpan === n;
              return (
                <button
                  key={label}
                  type="button"
                  aria-pressed={on}
                  title={`${n} de ${parentCols} colunas`}
                  className={`rounded-lg border px-1 py-1.5 text-xs font-medium transition-colors ${on ? "border-accent bg-accent/10 text-accent-text" : "border-line text-muted hover:border-line-strong hover:text-ink"}`}
                  onClick={() => onPlace({ ...cell, col: Math.min(cell.col, parentCols - n + 1), colSpan: n })}
                >
                  {label}
                </button>
              );
            })}
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-muted">Altura em casas</span>
            <span className="flex gap-1">
              <button type="button" className={btnSm} disabled={cell.rowSpan <= 1} onClick={() => onPlace({ ...cell, rowSpan: cell.rowSpan - 1 })}>
                − 1 linha
              </button>
              <button type="button" className={btnSm} onClick={() => onPlace({ ...cell, rowSpan: cell.rowSpan + 1 })}>
                + 1 linha
              </button>
            </span>
          </div>
          <p className="text-xs text-faint">Ou arraste as alças em qualquer lado do item para ocupar as casas vizinhas.</p>
          <p className="mt-1 text-xs font-medium text-ink">Posição exata</p>
          <Stepper label="Coluna" value={cell.col} min={1} max={parentCols} onChange={(v) => onPlace({ ...cell, col: v })} />
          <Stepper label="Ocupa colunas" value={cell.colSpan} min={1} max={parentCols} onChange={(v) => onPlace({ ...cell, colSpan: v })} />
          <Stepper label="Linha" value={cell.row} min={1} max={30} onChange={(v) => onPlace({ ...cell, row: v })} />
          <Stepper label="Ocupa linhas" value={cell.rowSpan} min={1} max={12} onChange={(v) => onPlace({ ...cell, rowSpan: v })} />
          <button type="button" className={`${btnSm} justify-self-start`} onClick={() => onPlace(null)}>
            Posição automática
          </button>
        </div>
      ) : null}
    </div>
  );
}
