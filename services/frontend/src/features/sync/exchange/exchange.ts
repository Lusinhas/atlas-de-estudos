import { hasCode, incoming, type Page, pull, remoteId } from "~/features/sync/client";
import type { Entry } from "~/features/sync/database";
import { read, transaction } from "~/features/sync/database";
import { receive } from "~/features/sync/merge";
import { state } from "~/features/sync/profile";
import { Ledger, record } from "./ledger";
import { Sender } from "./send";

const rounds = 20;

export class Exchange {
  notice?: string;
  private changed = false;
  private readonly ledger: Ledger;
  private readonly sender: Sender;

  constructor(
    private readonly db: IDBDatabase,
    private readonly owner: string,
  ) {
    this.ledger = new Ledger(db);
    this.sender = new Sender(db, owner, this.ledger);
  }

  get blocked() {
    return this.sender.blocked;
  }

  async run() {
    await this.ledger.open();

    for (let round = 0; round < rounds; round += 1) {
      await this.download();

      const rows = await this.pending();

      if (!rows.length) {
        await this.ledger.finish();
        return this.changed || this.sender.conflicted;
      }

      await this.sender.sendAll(rows);
    }

    throw new Error("A sincronização não terminou. Tente novamente.");
  }

  private async download() {
    try {
      await this.follow(await this.ledger.cursor());
    } catch (error) {
      if (!hasCode(error, "CURSOR_EXPIRED")) {
        throw error;
      }

      this.notice = error.message;
      await this.ledger.restart();
      this.changed = true;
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
      await this.ledger.confirm(tx);

      const { device } = await state(tx);

      for (const row of page.records) {
        this.changed = (await receive(tx, incoming(row), device.id)) || this.changed;
      }

      await record(tx, { cursor: page.nextCursor || cursor || null });
    });
  }

  private async pending() {
    const table = this.db.transaction("records").objectStore("records");
    const rows = await read<Entry[]>(table.getAll());

    return rows.filter((row) => row.dirty && !this.blocked.has(remoteId(row)));
  }
}
