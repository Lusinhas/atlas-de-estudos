import { IDBFactory } from "fake-indexeddb";
import { type Entry, openStore, read } from "~/features/sync/database";

export const note: Entry = {
  collection: "note",
  recordId: "question:77",
  value: { body: "Primeira versão" },
  deviceId: "este",
  updatedAt: "2026-07-01T10:00:00.000Z",
  deletedAt: null,
  version: 2,
  baseVersion: 1,
  dirty: true,
};

export async function store() {
  Object.defineProperty(globalThis, "indexedDB", {
    configurable: true,
    value: new IDBFactory(),
  });

  return openStore("merge", 1, (db) => {
    db.createObjectStore("records", { keyPath: ["collection", "recordId"] });
  });
}

export function rows(db: IDBDatabase) {
  return read<Entry[]>(db.transaction("records").objectStore("records").getAll());
}
