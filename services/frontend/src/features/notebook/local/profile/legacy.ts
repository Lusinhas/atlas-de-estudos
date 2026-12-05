import type { Entry } from "~/features/notebook/local/database";
import { existing, read, transaction } from "~/features/notebook/local/database";

type Legacy = Entry & { owner: string; pending: boolean; remoteVersion: number };

export async function legacyRows() {
  const db = await existing("atlas-caderno");

  if (!db) {
    return [];
  }

  try {
    return await read<Legacy[]>(
      db.transaction("records").objectStore("records").getAll(),
    );
  } finally {
    db.close();
  }
}

export async function legacyLink() {
  const db = await existing("atlas-caderno");

  if (!db) {
    return;
  }

  try {
    const rows = await transaction(db, ["meta"], false, async (tx) =>
      read(tx.objectStore("meta").getAll()),
    );

    return rows.find((row) => row?.vaultId && row?.device?.id && row?.phrase);
  } finally {
    db.close();
  }
}

export async function migrate(tx: IDBTransaction, rows: Legacy[], active: string) {
  for (const source of rows) {
    if (!source.collection || !source.recordId || !source.owner) {
      continue;
    }

    const owner = source.owner === "local" ? "offline" : source.owner;
    const visible = owner === active;
    const store = tx.objectStore(visible ? "records" : "archives");
    const parts = [source.collection, source.recordId];
    const prior = await read(store.get(visible ? parts : [owner, ...parts]));

    if (prior && JSON.stringify(prior.value) === JSON.stringify(source.value)) {
      continue;
    }

    const row = {
      ...source,
      recordId: prior
        ? `${source.recordId}-import-${crypto.randomUUID()}`
        : source.recordId,
      dirty: owner === "offline" || source.pending || !!prior,
      baseVersion: prior ? 0 : source.remoteVersion,
      ...(!visible && { owner }),
    };
    await read(store.add(row));
  }
}
