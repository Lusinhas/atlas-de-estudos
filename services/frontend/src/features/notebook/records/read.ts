import type { Entry } from "~/features/notebook/database";
import { read, transaction } from "~/features/notebook/database";
import { startSync } from "~/features/notebook/live";
import { account, active, database } from "~/features/notebook/profile";

export function snapshot() {
  return query({ owner: "", rows: [] }, async (table, owner) => ({
    owner,
    rows: await read<Entry[]>(table.getAll()),
  }));
}

export async function entries() {
  return (await snapshot()).rows;
}

export function listCollections(...names: string[]) {
  return query(
    names.map((): Entry[] => []),
    (table) => Promise.all(names.map((name) => visibleEntries(table, name))),
  );
}

export async function listRecords(collection: string) {
  const [records] = await listCollections(collection);
  return records.map(({ recordId: id, value }) => ({ id, value }));
}

export async function findEntry(
  collection: string,
  ids: string[],
  field?: string,
  match?: string,
) {
  return query(undefined, async (table) => {
    for (const id of ids) {
      const row: Entry | undefined = await read(table.get([collection, id]));

      if (row && !row.deletedAt) {
        return row;
      }
    }

    if (field && match) {
      const rows = await visibleEntries(table, collection);
      return rows.find((row) => row.value[field] === match);
    }
  });
}

export async function readRecord(collection: string, id: string) {
  return (await findEntry(collection, [id]))?.value;
}

async function visibleEntries(table: IDBObjectStore, collection: string) {
  const rows = await read<Entry[]>(table.index("by-collection").getAll(collection));
  return rows.filter((row) => !row.deletedAt);
}

async function query<T>(
  empty: T,
  load: (table: IDBObjectStore, owner: string) => Promise<T>,
) {
  if (!account()) {
    return empty;
  }

  startSync();

  const db = await database();

  return transaction(db, ["meta", "records"], false, async (tx) => {
    const { owner } = await active(tx);
    return load(tx.objectStore("records"), owner);
  });
}
