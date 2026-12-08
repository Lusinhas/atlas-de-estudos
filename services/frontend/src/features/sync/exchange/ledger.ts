import type { Entry, SyncState } from "~/features/sync/database";
import { read, transaction } from "~/features/sync/database";

export class Interrupted extends Error {
  constructor() {
    super("O caderno foi apagado durante a sincronização.");
  }
}

export class Ledger {
  private epoch?: string;

  constructor(private readonly db: IDBDatabase) {}

  async open() {
    this.epoch = await transaction(this.db, ["meta", "records"], true, async (tx) => {
      const meta = tx.objectStore("meta");
      const sync: SyncState | undefined = (await read(meta.get("sync")))?.value;

      if (sync?.account) {
        return sync.epoch;
      }

      await adopt(tx.objectStore("records"));
      meta.put({ key: "sync", value: { cursor: null, account: true } });

      return undefined;
    });
  }

  async confirm(tx: IDBTransaction) {
    const sync = await current(tx);

    if (sync?.epoch !== this.epoch || !sync?.account) {
      throw new Interrupted();
    }
  }

  async cursor() {
    const meta = this.db.transaction("meta").objectStore("meta");
    const sync: SyncState | undefined = (await read(meta.get("sync")))?.value;

    return sync?.cursor ?? "";
  }

  async restart() {
    await transaction(this.db, ["meta", "records"], true, async (tx) => {
      await this.confirm(tx);

      const table = tx.objectStore("records");

      for (const row of await read<Entry[]>(table.getAll())) {
        if (!row.dirty) {
          await read(table.delete([row.collection, row.recordId]));
        }
      }

      await record(tx, { cursor: null });
    });
  }

  async finish() {
    await transaction(this.db, ["meta"], true, (tx) =>
      record(tx, { lastSyncAt: new Date().toISOString() }),
    );
  }
}

export async function record(tx: IDBTransaction, change: Partial<SyncState>) {
  const previous = (await current(tx)) ?? {};

  tx.objectStore("meta").put({ key: "sync", value: { ...previous, ...change } });
}

async function current(tx: IDBTransaction): Promise<SyncState | undefined> {
  return (await read(tx.objectStore("meta").get("sync")))?.value;
}

async function adopt(table: IDBObjectStore) {
  for (const row of await read<Entry[]>(table.getAll())) {
    if (!row.deletedAt) {
      await read(table.put({ ...row, dirty: true, baseVersion: 0, version: 1 }));
    }
  }
}
