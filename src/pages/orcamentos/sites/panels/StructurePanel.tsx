import { useState } from "react";
import type { LayerNode, OutlineItem } from "./outline";

export type LayerAction = "hide" | "lock" | "rename";

const EYE = "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6";
const EYE_OFF = "M3 3l18 18M10.6 6.1A10 10 0 0 1 12 6c6.5 0 10 6 10 6a17 17 0 0 1-3 3.6M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 5.4-1.6";
const LOCK = "M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4";
const UNLOCK = "M6 11h12v10H6zM8 11V7a4 4 0 0 1 7.5-2";

/** Olho e cadeado de uma camada. */
function LayerToggles({ id, name, hidden, locked, onLayer }: { id: string; name: string; hidden: boolean; locked: boolean; onLayer: (id: string, a: LayerAction) => void }) {
  return (
    <>
      <button type="button" title={hidden ? "Mostrar" : "Esconder"} aria-label={`${hidden ? "Mostrar" : "Esconder"} ${name}`} aria-pressed={hidden} onClick={() => onLayer(id, "hide")} className={`grid size-7 place-items-center rounded-md hover:bg-sunken ${hidden ? "text-accent-text" : "text-muted"}`}>
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={hidden ? EYE_OFF : EYE} />
        </svg>
      </button>
      <button type="button" title={locked ? "Destravar" : "Travar (não move nem apaga sem querer)"} aria-label={`${locked ? "Destravar" : "Travar"} ${name}`} aria-pressed={locked} onClick={() => onLayer(id, "lock")} className={`grid size-7 place-items-center rounded-md hover:bg-sunken ${locked ? "text-accent-text" : "text-muted"}`}>
        <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d={locked ? LOCK : UNLOCK} />
        </svg>
      </button>
    </>
  );
}

/** Camadas de dentro de uma seção (árvore). */
function Layers({ nodes, depth, activeId, open, toggle, onSelect, onLayer }: { nodes: LayerNode[]; depth: number; activeId: string | null; open: Set<string>; toggle: (id: string) => void; onSelect: (id: string) => void; onLayer: (id: string, a: LayerAction) => void }) {
  return (
    <ul className="grid grid-cols-1" role="group">
      {nodes.map((n) => (
        <li key={n.id}>
          <div className={`group flex items-center gap-0.5 rounded-lg pr-1 ${n.id === activeId ? "bg-accent/10" : "hover:bg-sunken/60"} ${n.hidden ? "opacity-50" : ""}`} style={{ paddingLeft: depth * 12 }}>
            {n.children.length ? (
              <button type="button" onClick={() => toggle(n.id)} aria-expanded={open.has(n.id)} aria-label={`${open.has(n.id) ? "Fechar" : "Abrir"} ${n.name}`} className="grid size-6 shrink-0 place-items-center text-[10px] text-faint">
                {open.has(n.id) ? "▾" : "▸"}
              </button>
            ) : (
              <span className="size-6 shrink-0" />
            )}
            <button type="button" className="min-w-0 flex-1 truncate py-1.5 text-left text-xs" onClick={() => onSelect(n.id)} onDoubleClick={() => onLayer(n.id, "rename")} title="Clique seleciona · duplo clique renomeia">
              {n.name}
            </button>
            <span className={`flex shrink-0 ${n.hidden || n.locked ? "" : "opacity-0 group-hover:opacity-100 focus-within:opacity-100"}`}>
              <LayerToggles id={n.id} name={n.name} hidden={n.hidden} locked={n.locked} onLayer={onLayer} />
            </span>
          </div>
          {open.has(n.id) && n.children.length ? <Layers nodes={n.children} depth={depth + 1} activeId={activeId} open={open} toggle={toggle} onSelect={onSelect} onLayer={onLayer} /> : null}
        </li>
      ))}
    </ul>
  );
}

/** Lista das seções: clicar seleciona, arrastar reordena, botões para subir/descer/duplicar/apagar. */
export default function StructurePanel({
  items,
  activeId,
  onSelect,
  onMove,
  onAction,
  onLayer,
  selectedId,
}: {
  items: OutlineItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onMove: (dragId: string, targetId: string, where: "before" | "after") => void;
  onAction: (id: string, action: "up" | "down" | "dup" | "del") => void;
  onLayer: (id: string, action: LayerAction) => void;
  /** Item selecionado na página (destaca na árvore de camadas). */
  selectedId: string | null;
}) {
  const [drag, setDrag] = useState<string | null>(null);
  const [open, setOpen] = useState<Set<string>>(() => new Set());
  const toggle = (id: string) =>
    setOpen((o) => {
      const n = new Set(o);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const [over, setOver] = useState<{ id: string; where: "before" | "after" } | null>(null);

  if (!items.length) return <p className="text-sm text-muted">A página está vazia. Use Adicionar para colocar seções.</p>;
  return (
    <ol className="grid grid-cols-1 gap-1" aria-label="Seções da página">
      {items.map((it, i) => {
        const active = it.id === activeId;
        const line = over?.id === it.id ? (over.where === "before" ? "before:top-[-3px]" : "before:bottom-[-3px]") : "";
        return (
          <li
            key={it.id}
            draggable
            onDragStart={(e) => {
              setDrag(it.id);
              e.dataTransfer.effectAllowed = "move";
              e.dataTransfer.setData("text/plain", it.id);
            }}
            onDragOver={(e) => {
              if (!drag || drag === it.id) return;
              e.preventDefault();
              const r = e.currentTarget.getBoundingClientRect();
              setOver({ id: it.id, where: e.clientY > r.top + r.height / 2 ? "after" : "before" });
            }}
            onDragLeave={() => setOver((o) => (o?.id === it.id ? null : o))}
            onDrop={(e) => {
              e.preventDefault();
              if (drag && over && drag !== over.id) onMove(drag, over.id, over.where);
              setDrag(null);
              setOver(null);
            }}
            onDragEnd={() => {
              setDrag(null);
              setOver(null);
            }}
            className={`group relative grid grid-cols-1 rounded-xl border px-2 py-2 transition-colors ${it.hidden ? "opacity-60" : ""} ${
              active ? "border-accent bg-accent/5" : "border-line hover:border-line-strong"
            } ${drag === it.id ? "opacity-40" : ""} ${line ? `before:absolute before:inset-x-1 before:h-[3px] before:rounded-full before:bg-[#2f6fed] ${line}` : ""}`}
          >
            <div className="flex items-center gap-1">
            <span className="cursor-grab px-0.5 text-faint select-none" title="Arraste para reordenar" aria-hidden>
              ⠿
            </span>
            <button type="button" onClick={() => toggle(it.id)} aria-expanded={open.has(it.id)} aria-label={`${open.has(it.id) ? "Fechar" : "Ver"} camadas de ${it.kind}`} title="Ver as camadas desta seção" className="grid size-6 shrink-0 place-items-center rounded text-[10px] text-faint hover:bg-sunken">
              {open.has(it.id) ? "▾" : "▸"}
            </button>
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onSelect(it.id)} onDoubleClick={() => onLayer(it.id, "rename")} title="Clique vai até a seção · duplo clique renomeia">
              <span className="block truncate text-sm font-medium">
                <span className="mr-1.5 text-xs tabular-nums text-faint">{i + 1}</span>
                {it.kind}
              </span>
              {it.title ? <span className="block truncate text-xs text-muted">{it.title}</span> : null}
            </button>
            <span className="flex shrink-0 opacity-70 transition-opacity group-hover:opacity-100">
              <LayerToggles id={it.id} name={it.kind} hidden={it.hidden} locked={it.locked} onLayer={onLayer} />
              {(
                [
                  ["up", "↑", "Subir"],
                  ["down", "↓", "Descer"],
                  ["dup", "⧉", "Duplicar"],
                  ["del", "✕", "Apagar"],
                ] as const
              ).filter(([a]) => a !== "dup").map(([a, sym, label]) => (
                <button
                  key={a}
                  type="button"
                  title={label}
                  aria-label={`${label} ${it.kind}`}
                  disabled={(a === "up" && i === 0) || (a === "down" && i === items.length - 1)}
                  onClick={() => onAction(it.id, a)}
                  className={`grid size-7 place-items-center rounded-md text-xs hover:bg-sunken disabled:opacity-30 ${a === "del" ? "text-danger" : "text-muted"}`}
                >
                  {sym}
                </button>
              ))}
            </span>
            </div>
            {open.has(it.id) ? (
              <div className="mt-1 border-t border-line pt-1">
                {it.children.length ? <Layers nodes={it.children} depth={0} activeId={selectedId} open={open} toggle={toggle} onSelect={onSelect} onLayer={onLayer} /> : <p className="px-2 py-1 text-xs text-faint">Sem camadas dentro.</p>}
              </div>
            ) : null}
          </li>
        );
      })}
    </ol>
  );
}
