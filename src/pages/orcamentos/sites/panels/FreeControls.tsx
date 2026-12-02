import { btnPrimary, btnSm, inputSm } from "../../panelStyles";

export type FreeInfo = { x: number; y: number; z: number };

/**
 * Tela livre no painel Item (como no Canva):
 * - bloco comum → "Mover livre" (cada item fica onde você soltar)
 * - a própria tela → altura e voltar ao normal
 * - item dentro dela → posição exata, centralizar e camada (frente/trás)
 */
export default function FreeControls({
  free,
  inFree,
  container,
  onMake,
  onRemove,
  onHeight,
  onPos,
  onCenter,
  onLayer,
}: {
  free: { h: number } | null;
  inFree: FreeInfo | null;
  container: boolean;
  onMake: () => void;
  onRemove: () => void;
  onHeight: (px: number) => void;
  onPos: (x: number | null, y: number | null) => void;
  onCenter: () => void;
  onLayer: (dir: 1 | -1) => void;
}) {
  if (free)
    return (
      <div className="grid grid-cols-1 gap-3">
        <p className="rounded-lg bg-[#2f6fed]/8 px-3 py-2 text-xs text-muted">
          Tela livre: arraste os itens para qualquer ponto. As guias rosa encaixam nas bordas e no centro (Alt solta sem encaixe); setas empurram 1px (Shift: 10px). No celular os itens viram uma coluna.
        </p>
        <label className="grid grid-cols-1 gap-1">
          <span className="flex justify-between text-xs text-muted">
            Altura da tela <b className="font-medium tabular-nums text-ink">{free.h}px</b>
          </span>
          <input type="range" min={160} max={1400} step={10} value={free.h} onChange={(e) => onHeight(Number(e.target.value))} className="w-full accent-emerald-700" aria-label="Altura da tela livre" />
        </label>
        <button type="button" className={`${btnSm} justify-self-start`} onClick={onRemove} title="Os itens voltam a ficar um embaixo do outro">
          Voltar ao normal
        </button>
      </div>
    );
  if (inFree)
    return (
      <div className="grid grid-cols-1 gap-3">
        <div className="grid grid-cols-2 gap-2">
          <label className="grid grid-cols-1 gap-1">
            <span className="text-xs text-muted">Da esquerda (%)</span>
            <input className={inputSm} type="number" min={-50} max={100} step={0.5} value={inFree.x} onChange={(e) => onPos(Number(e.target.value), null)} aria-label="Posição da esquerda em %" />
          </label>
          <label className="grid grid-cols-1 gap-1">
            <span className="text-xs text-muted">Do topo (px)</span>
            <input className={inputSm} type="number" min={0} step={1} value={inFree.y} onChange={(e) => onPos(null, Number(e.target.value))} aria-label="Posição do topo em px" />
          </label>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" className={btnSm} onClick={onCenter} title="Centraliza na largura da tela">
            ↔ Centro
          </button>
          <button type="button" className={btnSm} onClick={() => onLayer(1)} title="Fica por cima dos outros">
            ▲ Frente
          </button>
          <button type="button" className={btnSm} onClick={() => onLayer(-1)} title="Fica por baixo dos outros">
            ▼ Trás
          </button>
        </div>
        <p className="text-xs text-faint">Arraste para fora da tela livre para levar o item de volta ao resto da página.</p>
      </div>
    );
  if (!container) return null;
  return (
    <div className="grid grid-cols-1 gap-2">
      <p className="text-xs text-muted">Solta os itens deste bloco: cada um fica exatamente onde você arrastar, como no Canva.</p>
      <button type="button" className={`${btnPrimary} justify-self-start`} onClick={onMake}>
        ✥ Mover livre
      </button>
    </div>
  );
}
