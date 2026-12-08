import type { Entry, SyncState } from "~/features/notebook/database";
import { read, transaction } from "~/features/notebook/database";
import { state } from "~/features/notebook/profile";
import {
  incoming,
  type Page,
  pull,
  push,
  type Receipt,
  RemoteError,
  remoteId,
} from "./client";
import { acknowledge, receive } from "./merge";

const batchSize = 100;
const batchBytes = 900_000;

export class Interrupted extends Error {
  constructor() {
    super("O caderno foi apagado durante a sincronização.");
  }
}

export class Exchange {
  notice?: string;
  readonly blocked = new Set<string>();
  private changed = false;
  private epoch?: string;

  constructor(
    private readonly db: IDBDatabase,
    private readonly owner: string,
  ) {}

  async run() {
    this.epoch = await this.prepare();

    for (let round = 0; round < 20; round += 1) {
      await this.download();

      const rows = await this.pending();

      if (!rows.length) {
        await this.finish();
        return this.changed;
      }

      for (const batch of batches(rows)) {
        await this.send(batch);
      }
    }

    throw new Error("A sincronização não terminou. Tente novamente.");
  }

  private prepare() {
    return transaction(this.db, ["meta", "records"], true, async (tx) => {
      const meta = tx.objectStore("meta");
      const sync: SyncState | undefined = (await read(meta.get("sync")))?.value;

      if (sync?.account) {
        return sync.epoch;
      }

      const table = tx.objectStore("records");

      for (const row of await read<Entry[]>(table.getAll())) {
        if (!row.deletedAt) {
          await read(table.put({ ...row, dirty: true, baseVersion: 0, version: 1 }));
        }
      }

      meta.put({ key: "sync", value: { cursor: null, account: true } });

      return undefined;
    });
  }

  private async download() {
    try {
      await this.follow((await this.sync()).cursor ?? "");
    } catch (error) {
      if (!expired(error)) {
        throw error;
      }

      this.notice = error.message;
      await this.restart();
      await this.follow("");
    }
  }

  private async follow(start: string) {
    let cursor = start;

    while (true) {
      const page = await pull(cursor, this.owner);

      await this.store(page, cursor);

      if (!page.hasMore) {
        return;
      }

      if (!page.nextCursor || page.nextCursor === cursor) {
        throw new Error("A sincronização foi interrompida. Tente novamente.");
      }

      cursor = page.nextCursor;
    }
  }

  private async store(page: Page, cursor: string) {
    await transaction(this.db, ["meta", "records"], true, async (tx) => {
      await this.confirm(tx);

      const { device } = await state(tx);

      for (const row of page.records) {
        this.changed = (await receive(tx, incoming(row), device.id)) || this.changed;
      }

      await save(tx, { cursor: page.nextCursor || cursor || null });
    });
  }

  private async restart() {
    await transaction(this.db, ["meta", "records"], true, async (tx) => {
      await this.confirm(tx);

      const table = tx.objectStore("records");

      for (const row of await read<Entry[]>(table.getAll())) {
        if (!row.dirty) {
          await read(table.delete([row.collection, row.recordId]));
        }
      }

      await save(tx, { cursor: null });
    });
    this.changed = true;
  }

  private async pending() {
    const table = this.db.transaction("records").objectStore("records");
    const rows = await read<Entry[]>(table.getAll());

    return rows.filter((row) => row.dirty && !this.blocked.has(remoteId(row)));
  }

  private async send(batch: Entry[]): Promise<void> {
    let receipt: Receipt;

    await transaction(this.db, ["meta"], false, (tx) => this.confirm(tx));

    try {
      receipt = await push(batch, this.owner);
    } catch (error) {
      if (tooLarge(error) && batch.length === 1) {
        this.blocked.add(remoteId(batch[0]));
        return;
      }

      if (!tooLarge(error)) {
        throw error;
      }

      const middle = Math.ceil(batch.length / 2);

      await this.send(batch.slice(0, middle));
      await this.send(batch.slice(middle));

      return;
    }

    await transaction(this.db, ["meta", "records"], true, async (tx) => {
      await this.confirm(tx);
      await acknowledge(tx, batch, receipt, (await state(tx)).device.id);
    });
    this.changed = receipt.conflicts.length > 0 || this.changed;
  }

  private async confirm(tx: IDBTransaction) {
    const sync: SyncState | undefined = (await read(tx.objectStore("meta").get("sync")))
      ?.value;

    if (sync?.epoch !== this.epoch || !sync?.account) {
      throw new Interrupted();
    }
  }

  private async sync(): Promise<SyncState> {
    const meta = this.db.transaction("meta").objectStore("meta");

    return (await read(meta.get("sync")))?.value ?? { cursor: null };
  }

  private async finish() {
    await transaction(this.db, ["meta"], true, (tx) =>
      save(tx, { lastSyncAt: new Date().toISOString() }),
    );
  }
}

async function save(tx: IDBTransaction, change: Partial<SyncState>) {
  const meta = tx.objectStore("meta");
  const previous = (await read(meta.get("sync")))?.value ?? {};

  meta.put({ key: "sync", value: { ...previous, ...change } });
}

function expired(error: unknown): error is RemoteError {
  return error instanceof RemoteError && error.code === "CURSOR_EXPIRED";
}

function tooLarge(error: unknown) {
  return error instanceof RemoteError && error.code === "PAYLOAD_TOO_LARGE";
}

function* batches(rows: Entry[]) {
  let batch: Entry[] = [];
  let bytes = 0;

  for (const row of rows) {
    const size = JSON.stringify(row).length;

    if (batch.length && (batch.length >= batchSize || bytes + size > batchBytes)) {
      yield batch;
      batch = [];
      bytes = 0;
    }

    batch.push(row);
    bytes += size;
  }

  if (batch.length) {
    yield batch;
  }
}
