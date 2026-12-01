/**
 * Rascunhos do editor de modelos, guardados no navegador (IndexedDB).
 * Imagens trocadas ficam embutidas no HTML, então o tamanho passa fácil do
 * limite do localStorage; o IndexedDB aguenta centenas de MB.
 */

export type SiteDraft = {
  id: string;
  modelId: string;
  name: string;
  html: string;
  updatedAt: string;
};

const DB = "devbossle-sites";
const STORE = "drafts";
const BLOCKS = "blocks";
const UPLOADS = "uploads";

function open(): Promise<IDBDatabase> {
  return new Promise((ok, fail) => {
    const req = indexedDB.open(DB, 3);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE, { keyPath: "id" });
      if (!req.result.objectStoreNames.contains(BLOCKS)) req.result.createObjectStore(BLOCKS, { keyPath: "id" });
      if (!req.result.objectStoreNames.contains(UPLOADS)) req.result.createObjectStore(UPLOADS, { keyPath: "id" });
    };
    req.onsuccess = () => ok(req.result);
    req.onerror = () => fail(req.error ?? new Error("IndexedDB indisponível"));
  });
}

async function tx<T>(mode: IDBTransactionMode, run: (store: IDBObjectStore) => IDBRequest<T>, store = STORE): Promise<T> {
  const db = await open();
  try {
    return await new Promise<T>((ok, fail) => {
      const req = run(db.transaction(store, mode).objectStore(store));
      req.onsuccess = () => ok(req.result);
      req.onerror = () => fail(req.error ?? new Error("Falha no IndexedDB"));
    });
  } finally {
    db.close();
  }
}

export async function listDrafts(): Promise<SiteDraft[]> {
  const all = await tx<SiteDraft[]>("readonly", (s) => s.getAll() as IDBRequest<SiteDraft[]>);
  return all.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export const getDraft = (id: string) => tx<SiteDraft | undefined>("readonly", (s) => s.get(id) as IDBRequest<SiteDraft | undefined>);

export const saveDraft = (d: SiteDraft) => tx("readwrite", (s) => s.put(d));

export const deleteDraft = (id: string) => tx("readwrite", (s) => s.delete(id));

export const newDraftId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `d-${Date.now()}-${Math.random().toString(36).slice(2)}`;

// ---------- Meus blocos (seções salvas para reusar) ----------

export type SavedBlock = { id: string; name: string; html: string; createdAt: string };

export async function listBlocks(): Promise<SavedBlock[]> {
  const all = await tx<SavedBlock[]>("readonly", (s) => s.getAll() as IDBRequest<SavedBlock[]>, BLOCKS);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const saveBlock = (b: SavedBlock) => tx("readwrite", (s) => s.put(b), BLOCKS);
export const deleteBlock = (id: string) => tx("readwrite", (s) => s.delete(id), BLOCKS);

// ---------- Uploads (imagens guardadas para usar em qualquer site) ----------

export type Upload = { id: string; name: string; data: string; createdAt: string };

export async function listUploads(): Promise<Upload[]> {
  const all = await tx<Upload[]>("readonly", (s) => s.getAll() as IDBRequest<Upload[]>, UPLOADS);
  return all.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}
export const saveUpload = (u: Upload) => tx("readwrite", (s) => s.put(u), UPLOADS);
export const deleteUpload = (id: string) => tx("readwrite", (s) => s.delete(id), UPLOADS);
