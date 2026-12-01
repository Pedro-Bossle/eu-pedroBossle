import { useEffect, useState } from "react";
import { btnSm, labelClass } from "../../panelStyles";
import Select from "../../ui/Select";
import { deleteBlock, listBlocks, type SavedBlock } from "../drafts";
import { ICONS } from "./icons";
import { ANIMS, HOVERS, SECTIONS } from "./sections";

/** Aba Blocos: seções prontas e "Meus blocos" para inserir na página. */
export function BlocksPanel({
  onInsert,
  hasSelection,
  showToast,
  version,
}: {
  onInsert: (html: string, name: string) => void;
  hasSelection: boolean;
  showToast: (m: string) => void;
  version: number;
}) {
  const [mine, setMine] = useState<SavedBlock[]>([]);
  useEffect(() => {
    listBlocks()
      .then(setMine)
      .catch(() => setMine([]));
  }, [version]);

  const groups = [...new Set(SECTIONS.map((s) => s.group))];
  return (
    <div className="grid grid-cols-1 gap-5">
      <p className="rounded-lg bg-sunken/60 px-3 py-2 text-xs text-muted">
        {hasSelection ? "A seção entra logo depois da seção selecionada." : "A seção entra no fim da página (antes do rodapé). Selecione algo na página para inserir depois dele."}
      </p>
      {mine.length ? (
        <div className="grid grid-cols-1 gap-2">
          <p className={labelClass}>Meus blocos</p>
          <ul className="grid grid-cols-1 gap-1.5">
            {mine.map((b) => (
              <li key={b.id} className="flex items-center gap-2 rounded-xl border border-line px-3 py-2">
                <span className="min-w-0 flex-1 truncate text-sm font-medium">{b.name}</span>
                <button type="button" className={btnSm} onClick={() => onInsert(b.html, b.name)}>
                  Inserir
                </button>
                <button
                  type="button"
                  className={`${btnSm} text-danger`}
                  aria-label={`Excluir ${b.name}`}
                  onClick={async () => {
                    await deleteBlock(b.id);
                    setMine((l) => l.filter((x) => x.id !== b.id));
                    showToast("Bloco excluído");
                  }}
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      {groups.map((g) => (
        <div key={g} className="grid grid-cols-1 gap-2">
          <p className={labelClass}>{g}</p>
          <ul className="grid grid-cols-1 gap-1.5">
            {SECTIONS.filter((s) => s.group === g).map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onInsert(s.html(), s.name)}
                  className="group flex w-full items-center gap-3 rounded-xl border border-line px-3 py-2.5 text-left transition-colors hover:border-line-strong hover:bg-sunken/50"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium">{s.name}</span>
                    <span className="block text-xs text-muted">{s.hint}</span>
                  </span>
                  <span className="shrink-0 text-lg leading-none text-faint group-hover:text-accent-text" aria-hidden>
                    +
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/** Controles de animação, efeito ao passar o mouse e ícone do item selecionado. */
export function MotionControls({
  anim,
  delay,
  hover,
  isSvg,
  onAttr,
  onReplay,
  onIcon,
  onSelectSection,
  onSaveBlock,
}: {
  anim: string;
  delay: string;
  hover: string;
  isSvg: boolean;
  onAttr: (name: "data-anim" | "data-delay" | "data-hover", value: string) => void;
  onReplay: () => void;
  onIcon: (name: string) => void;
  onSelectSection: () => void;
  onSaveBlock: () => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-4 border-t border-line pt-4">
      {isSvg ? (
        <div className="grid grid-cols-1 gap-2">
          <p className={labelClass}>Trocar ícone</p>
          <div className="grid grid-cols-8 gap-1">
            {Object.entries(ICONS).map(([k, i]) => (
              <button
                key={k}
                type="button"
                title={i.label}
                aria-label={i.label}
                onClick={() => onIcon(k)}
                className="grid aspect-square place-items-center rounded-lg border border-line text-muted transition-colors hover:border-accent hover:text-accent-text"
              >
                <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                  <path d={i.d} />
                </svg>
              </button>
            ))}
          </div>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-2">
        <p className={labelClass}>Animação ao aparecer</p>
        <div className="grid grid-cols-[minmax(0,1fr)_110px] gap-2">
          <Select ariaLabel="Animação de entrada" value={anim} onChange={(v) => onAttr("data-anim", v)} options={ANIMS} size="sm" />
          <Select
            ariaLabel="Atraso"
            value={delay}
            onChange={(v) => onAttr("data-delay", v)}
            size="sm"
            options={[
              { value: "", label: "Sem atraso" },
              ...[100, 200, 300, 400, 600, 800].map((n) => ({ value: String(n), label: `${n} ms` })),
            ]}
          />
        </div>
        {anim ? (
          <button type="button" className={`${btnSm} justify-self-start`} onClick={onReplay}>
            ▶ Ver animação
          </button>
        ) : null}
      </div>

      <div className="grid grid-cols-1 gap-2">
        <p className={labelClass}>Ao passar o mouse</p>
        <Select ariaLabel="Efeito ao passar o mouse" value={hover} onChange={(v) => onAttr("data-hover", v)} options={HOVERS} size="sm" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={btnSm} onClick={onSelectSection}>
          Selecionar a seção
        </button>
        <button type="button" className={btnSm} onClick={onSaveBlock} title="Guarda a seção deste item para inserir em outros sites">
          Salvar em Meus blocos
        </button>
      </div>
      <p className="text-xs text-faint">
        Dica: selecione a seção e use Subir/Descer para reordenar, ou Duplicar para repetir.
      </p>
    </div>
  );
}
