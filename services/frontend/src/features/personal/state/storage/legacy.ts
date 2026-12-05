import { isObject, type LegacyNotebook } from "./contracts";
import { read } from "./database";
import { legacyEntry } from "./entry";

export async function legacyNotebook(requestedOwner?: string): Promise<LegacyNotebook> {
  const database = await legacyDatabase();
  const empty = { owner: undefined, entries: [] };

  if (!database) {
    return empty;
  }

  try {
    if (!database.objectStoreNames.contains("records")) {
      return empty;
    }

    const stores = Array.from(database.objectStoreNames);
    const transaction = database.transaction(stores);
    const metadata = stores.includes("meta")
      ? read(transaction.objectStore("meta").get("owner"))
      : undefined;
    const owner = ownerValue(await metadata);

    if (requestedOwner && requestedOwner !== owner) {
      return await archived(transaction, requestedOwner);
    }

    const records = await read(transaction.objectStore("records").getAll());
    const entries = records.flatMap((record: unknown) => legacyEntry(record, owner));

    return { owner, entries };
  } finally {
    database.close();
  }
}

async function archived(
  transaction: IDBTransaction,
  owner: string,
): Promise<LegacyNotebook> {
  if (!transaction.objectStoreNames.contains("archives")) {
    return { owner, entries: [] };
  }

  const store = transaction.objectStore("archives");
  const records = store.indexNames.contains("owner")
    ? await read(store.index("owner").getAll(owner))
    : (await read(store.getAll())).filter(
        (value) => isObject(value) && value.owner === owner,
      );

  return { owner, entries: records.flatMap((value) => legacyEntry(value, owner)) };
}

export function legacyBelongs(legacy: LegacyNotebook, owner: string) {
  return legacy.owner === owner || (legacy.owner === undefined && owner === "local");
}

function ownerValue(record: unknown) {
  return isObject(record) && typeof record.value === "string"
    ? record.value
    : undefined;
}

function legacyDatabase() {
  return new Promise<IDBDatabase | undefined>((resolve, reject) => {
    const request = indexedDB.open("atlas-vivo");
    let missing = false;

    request.onupgradeneeded = () => {
      missing = true;
      request.transaction?.abort();
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => (missing ? resolve(undefined) : reject(request.error));
  });
}
