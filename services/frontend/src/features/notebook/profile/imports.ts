import type { Entry } from "~/features/notebook/database";
import { existing, read, transaction } from "~/features/notebook/database";
import { account, database } from "./state";

type Stored = Entry & { owner?: string };

const sources = ["atlas-vivo", "atlas-caderno"];
const marker = "imported";

export async function localData() {
  const owner = account();

  if (!owner) {
    return [];
  }

  const groups = await Promise.all(sources.map(readSource));

  return unique([...groups.flat(), ...(await archived())]);
}

export async function importLocal() {
  const rows = await localData();
  const db = await database();

  await transaction(db, ["meta", "records", "archives"], true, async (tx) => {
    for (const row of rows) {
      await adopt(tx.objectStore("records"), row);
    }

    await read(tx.objectStore("archives").clear());
    tx.objectStore("meta").put({ key: "import", value: "done" });
  });
  await Promise.all(sources.map(markSource));
  window.dispatchEvent(new Event("atlas-notebook"));

  return rows.length;
}

export async function pendingImport() {
  const rows = await localData();

  if (!rows.length) {
    return null;
  }

  const meta = (await database()).transaction("meta").objectStore("meta");
  const choice = (await read(meta.get("import")))?.value;

  return choice === "done" ? null : { count: rows.length, later: choice === "later" };
}

export async function postponeImport() {
  await transaction(await database(), ["meta"], true, async (tx) => {
    tx.objectStore("meta").put({ key: "import", value: "later" });
  });
}

async function readSource(name: string) {
  const db = await existing(name, true);

  if (!db) {
    return [];
  }

  try {
    const stores = ["records", "archives"].filter((store) =>
      db.objectStoreNames.contains(store),
    );
    const marked = await imported(db);

    return marked
      ? []
      : (await Promise.all(stores.map((store) => all(db, store)))).flat();
  } finally {
    db.close();
  }
}

async function archived() {
  const db = await database();

  return all(db, "archives");
}

async function all(db: IDBDatabase, store: string): Promise<Stored[]> {
  const rows: Stored[] = await read(db.transaction(store).objectStore(store).getAll());

  return rows.filter((row) => row?.collection && row.recordId && !row.deletedAt);
}

async function imported(db: IDBDatabase) {
  if (!db.objectStoreNames.contains("meta")) {
    return false;
  }

  const meta = db.transaction("meta").objectStore("meta");

  return !!(await read(meta.get(marker)));
}

async function markSource(name: string) {
  const db = await existing(name, true);

  if (!db?.objectStoreNames.contains("meta")) {
    db?.close();
    return;
  }

  try {
    await transaction(db, ["meta"], true, async (tx) => {
      const meta = tx.objectStore("meta");

      await forget(meta);
      await read(
        meta.keyPath === null ? meta.put(true, marker) : meta.put({ key: marker }),
      );
    });
  } finally {
    db.close();
  }
}

async function forget(meta: IDBObjectStore) {
  for (const key of await read(meta.getAllKeys())) {
    const row = await read(meta.get(key));

    if (row?.phrase || row?.value?.phrase || key === "vault") {
      await read(meta.delete(key));
    }
  }
}

async function adopt(table: IDBObjectStore, source: Stored) {
  const prior: Entry | undefined = await read(
    table.get([source.collection, source.recordId]),
  );

  if (prior && !prior.deletedAt && same(prior, source)) {
    return;
  }

  const recordId =
    prior && !prior.deletedAt
      ? `${source.recordId.slice(0, 100)}-importado-${crypto.randomUUID()}`
      : source.recordId;

  await read(table.put(fresh(source, recordId)));
}

function fresh(source: Stored, recordId: string): Entry {
  return {
    collection: source.collection,
    recordId,
    value: source.value ?? {},
    deviceId: source.deviceId ?? "",
    updatedAt: source.updatedAt ?? new Date().toISOString(),
    deletedAt: null,
    version: 1,
    baseVersion: 0,
    dirty: true,
  };
}

function unique(rows: Stored[]) {
  const seen = new Set<string>();

  return rows.filter((row) => {
    const key = JSON.stringify([row.collection, row.recordId, row.value]);
    const known = seen.has(key);
    seen.add(key);

    return !known;
  });
}

function same(left: Entry, right: Entry) {
  return JSON.stringify(left.value) === JSON.stringify(right.value);
}
