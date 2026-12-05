import type { IDBPTransaction } from "idb";
import type { Database, NotebookSchema } from "../database";
import { deletedCopies, deletedKey, storedCopies } from "./catalog";
import { Collection, offlineOwner } from "./collection";

type Transaction = IDBPTransaction<
  NotebookSchema,
  ["meta", "records", "archives"],
  "readonly"
>;

export interface LocalNotebook {
  id: string;
  deletedAt: string | null;
  active: boolean;
  recovered?: true;
}

export async function rememberDeletedCopy(meta: Collection["meta"], id: string) {
  const entries = new Map(await deletedCopies(meta));
  entries.set(id, new Date().toISOString());

  await meta.put({ key: deletedKey, value: Object.fromEntries(entries) });
}

export async function localCopies(tx: Transaction, owner: string | null) {
  const copies = await storedCopies(tx.objectStore("meta"));

  if (!copies.length) {
    return [];
  }

  const active = owner ?? offlineOwner;
  copies.unshift([offlineOwner, null]);
  const index = tx.objectStore("archives").index("owner");
  const available = await Promise.all(
    copies.map(async ([id, deletedAt]): Promise<LocalNotebook | undefined> => {
      if (id === offlineOwner || id === active || (await index.getKey(id))) {
        const copy: LocalNotebook = { id, deletedAt, active: id === active };
        if (id !== offlineOwner && deletedAt === null) {
          copy.recovered = true;
        }

        return copy;
      }
    }),
  );

  return available.filter((copy) => copy !== undefined);
}

export async function activateLocalCopy(db: Database, id: string) {
  const pages = new Collection(db);
  const meta = pages.meta;

  if (await meta.get("vault")) {
    throw new Error("Desconecte o aparelho para abrir outro caderno local.");
  }

  const copies = await storedCopies(meta);

  if (!copies.length || (id !== offlineOwner && !copies.some(([key]) => key === id))) {
    throw new Error("Este caderno não está disponível neste navegador.");
  }

  await pages.restore(id);
  await pages.transaction.done;
}
