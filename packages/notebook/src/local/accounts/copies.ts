import { vaultIdentifierSchema } from "@atlas/core";
import type { IDBPTransaction } from "idb";
import { type Database, fields, type NotebookSchema } from "../database";
import { Collection, offlineOwner } from "./collection";

const key = "local-notebooks";
type Reader = Pick<Collection["meta"], "get">;
type Transaction = IDBPTransaction<
  NotebookSchema,
  ["meta", "records", "archives"],
  "readonly"
>;

export interface LocalNotebook {
  id: string;
  deletedAt: string | null;
  active: boolean;
}

async function deletedCopies(meta: Reader) {
  const saved = (await meta.get(key))?.value;

  return Object.entries(fields(saved)).filter(
    (entry): entry is [string, string] =>
      vaultIdentifierSchema.safeParse(entry[0]).success &&
      typeof entry[1] === "string" &&
      Number.isFinite(Date.parse(entry[1])),
  );
}

export async function rememberDeletedCopy(meta: Collection["meta"], id: string) {
  const entries = new Map(await deletedCopies(meta));
  entries.set(id, new Date().toISOString());

  await meta.put({ key, value: Object.fromEntries(entries) });
}

export async function localCopies(tx: Transaction, owner: string | null) {
  const deleted = await deletedCopies(tx.objectStore("meta"));

  if (!deleted.length) {
    return [];
  }

  const active = owner ?? offlineOwner;
  const copies: Array<[string, string | null]> = [[offlineOwner, null], ...deleted];
  const index = tx.objectStore("archives").index("owner");
  const available = await Promise.all(
    copies.map(async ([id, deletedAt]): Promise<LocalNotebook | undefined> => {
      if (id === active || (await index.getKey(id))) {
        return { id, deletedAt, active: id === active };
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

  const deleted = await deletedCopies(meta);

  if (
    !deleted.length ||
    (id !== offlineOwner && !deleted.some(([key]) => key === id))
  ) {
    throw new Error("Este caderno não está disponível neste navegador.");
  }

  await pages.restore(id);
  await pages.transaction.done;
}
