import { useState } from "react";
import type { OutlineItem } from "./outline";

/** Lista das seções: clicar seleciona, arrastar reordena, botões para subir/descer/duplicar/apagar. */
export default function StructurePanel({
  items,
  activeId,
  onSelect,
  onMove,
  onAction,
}: {
  items: OutlineItem[];
  activeId: string | null;
  onSelect: (id: string) => void;
  onMove: (dragId: string, targetId: string, where: "before" | "after") => void;
  onAction: (id: string, action: "up" | "down" | "dup" | "del") => void;
}) {
  const [drag, setDrag] = useState<string | null>(null);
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
            className={`group relative flex items-center gap-2 rounded-xl border px-2 py-2 transition-colors ${
              active ? "border-accent bg-accent/5" : "border-line hover:border-line-strong"
            } ${drag === it.id ? "opacity-40" : ""} ${line ? `before:absolute before:inset-x-1 before:h-[3px] before:rounded-full before:bg-[#2f6fed] ${line}` : ""}`}
          >
            <span className="cursor-grab px-1 text-faint select-none" title="Arraste para reordenar" aria-hidden>
              ⠿
            </span>
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => onSelect(it.id)}>
              <span className="block text-sm font-medium">
                <span className="mr-1.5 text-xs tabular-nums text-faint">{i + 1}</span>
                {it.kind}
              </span>
              {it.title ? <span className="block truncate text-xs text-muted">{it.title}</span> : null}
            </button>
            <span className="flex shrink-0 opacity-70 transition-opacity group-hover:opacity-100">
              {(
                [
                  ["up", "↑", "Subir"],
                  ["down", "↓", "Descer"],
                  ["dup", "⧉", "Duplicar"],
                  ["del", "✕", "Apagar"],
                ] as const
              ).map(([a, sym, label]) => (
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
          </li>
        );
      })}
    </ol>
  );
}
