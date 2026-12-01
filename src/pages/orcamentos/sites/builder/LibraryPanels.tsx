import { useEffect, useState, type DragEvent } from "react";
import Icon from "../../ui/Icon";
import { btnPrimary, labelClass } from "../../panelStyles";
import { deleteUpload, listUploads, newDraftId, saveUpload, type Upload } from "../drafts";
import { EXTERNAL_DRAG } from "../overlay";
import { imageToDataUrl } from "../templateDoc";
import { ELEMENTS } from "./elements";

/** O que vai junto quando se arrasta do painel para a página. */
export type LibraryPayload = { kind: "el"; id: string } | { kind: "img"; data: string; name: string };

const startDrag = (e: DragEvent, p: LibraryPayload) => {
  e.dataTransfer.effectAllowed = "copy";
  e.dataTransfer.setData(EXTERNAL_DRAG, JSON.stringify(p));
};

/** Aba Elementos: clique para inserir (depois do item selecionado) ou arraste para onde quiser. */
export function ElementsPanel({ onUse }: { onUse: (p: LibraryPayload) => void }) {
  const groups = [...new Set(ELEMENTS.map((e) => e.group))];
  return (
    <div className="grid grid-cols-1 gap-5">
      <p className="rounded-lg bg-sunken/60 px-3 py-2 text-xs text-muted">Arraste para a página (a linha azul mostra onde entra) ou clique para colocar logo depois do item selecionado.</p>
      {groups.map((g) => (
        <div key={g} className="grid grid-cols-1 gap-2">
          <p className={labelClass}>{g}</p>
          <div className="grid grid-cols-3 gap-2">
            {ELEMENTS.filter((e) => e.group === g).map((el) => (
              <button
                key={el.id}
                type="button"
                draggable
                onDragStart={(e) => startDrag(e, { kind: "el", id: el.id })}
                onClick={() => onUse({ kind: "el", id: el.id })}
                title={`${el.name}: clique ou arraste`}
                className="grid min-w-0 cursor-grab justify-items-center gap-1.5 rounded-xl border border-line px-1 py-3 text-center text-[11px] leading-tight font-medium text-muted transition-colors hover:border-accent hover:text-ink active:cursor-grabbing"
              >
                <Icon d={el.icon} className="size-5" />
                <span className="w-full truncate">{el.name}</span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

/** Aba Uploads: imagens guardadas neste navegador para usar em qualquer site. */
export function UploadsPanel({ onUse, imageSelected, showToast }: { onUse: (p: LibraryPayload) => void; imageSelected: boolean; showToast: (m: string) => void }) {
  const [list, setList] = useState<Upload[] | null>(null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    listUploads()
      .then(setList)
      .catch(() => setList([]));
  }, []);

  const add = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true);
    try {
      const added: Upload[] = [];
      for (const f of Array.from(files).filter((x) => x.type.startsWith("image/"))) {
        const u = { id: newDraftId(), name: f.name, data: await imageToDataUrl(f, 1600), createdAt: new Date().toISOString() };
        await saveUpload(u);
        added.push(u);
      }
      setList((l) => [...added.reverse(), ...(l ?? [])]);
      if (added.length) showToast(`${added.length} imagem${added.length > 1 ? "ns" : ""} guardada${added.length > 1 ? "s" : ""}`);
    } catch {
      showToast("Não consegui guardar a imagem neste navegador");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <label className={`${btnPrimary} cursor-pointer justify-center`}>
        <Icon d="M12 16V4m0 0-4 4m4-4 4 4M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" className="size-4" />
        {busy ? "Guardando…" : "Enviar imagens"}
        <input type="file" accept="image/*" multiple className="sr-only" onChange={(e) => void add(e.target.files)} aria-label="Enviar imagens" />
      </label>
      <p className="rounded-lg bg-sunken/60 px-3 py-2 text-xs text-muted">
        {imageSelected ? "Clique numa imagem para trocar a imagem selecionada" : "Clique para colocar depois do item selecionado"}, ou arraste para a página (soltar em cima de uma imagem troca ela).
      </p>
      {list === null ? null : list.length ? (
        <ul className="grid grid-cols-3 gap-2" aria-label="Imagens enviadas">
          {list.map((u) => (
            <li key={u.id} className="group relative">
              <button
                type="button"
                draggable
                onDragStart={(e) => startDrag(e, { kind: "img", data: u.data, name: u.name })}
                onClick={() => onUse({ kind: "img", data: u.data, name: u.name })}
                title={u.name}
                className="block aspect-square w-full cursor-grab overflow-hidden rounded-xl border border-line bg-sunken transition hover:border-accent"
              >
                <img src={u.data} alt={u.name} className="size-full object-cover" draggable={false} />
              </button>
              <button
                type="button"
                aria-label={`Excluir ${u.name}`}
                title="Excluir"
                onClick={async () => {
                  await deleteUpload(u.id);
                  setList((l) => (l ?? []).filter((x) => x.id !== u.id));
                }}
                className="absolute top-1 right-1 grid size-6 place-items-center rounded-full bg-black/60 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 focus:opacity-100"
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-muted">Nenhuma imagem ainda. Envie fotos do cliente uma vez e use em qualquer site.</p>
      )}
    </div>
  );
}
