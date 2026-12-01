import { useState, type ReactNode } from "react";
import Icon from "../../ui/Icon";

const KEY = "devbossle-editor-folds";

const readOpen = (): Record<string, boolean> => {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? "{}") as Record<string, boolean>;
  } catch {
    return {};
  }
};

/**
 * Seção recolhível do painel (estilo Canva): ícone, título, um resumo do que
 * está aplicado e a seta. Lembra se você deixou aberta ou fechada.
 */
export default function Fold({
  id,
  title,
  icon,
  summary,
  defaultOpen = false,
  children,
}: {
  id: string;
  title: string;
  icon: string;
  summary?: string;
  defaultOpen?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(() => readOpen()[id] ?? defaultOpen);
  const toggle = () => {
    const next = !open;
    setOpen(next);
    try {
      localStorage.setItem(KEY, JSON.stringify({ ...readOpen(), [id]: next }));
    } catch {
      /* sem armazenamento: só não lembra */
    }
  };
  return (
    <section className="border-b border-line last:border-b-0">
      <button type="button" onClick={toggle} aria-expanded={open} className="flex w-full items-center gap-2.5 py-3 text-left">
        <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-sunken text-muted">
          <Icon d={icon} className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-medium text-ink">{title}</span>
          {summary && !open ? <span className="block truncate text-xs text-faint">{summary}</span> : null}
        </span>
        <Icon d="m6 9 6 6 6-6" className={`size-4 shrink-0 text-faint transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open ? <div className="grid grid-cols-1 gap-3 pb-4">{children}</div> : null}
    </section>
  );
}
