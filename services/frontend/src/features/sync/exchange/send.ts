import { hasCode, push, type Receipt, remoteId } from "~/features/sync/client";
import type { Entry } from "~/features/sync/database";
import { transaction } from "~/features/sync/database";
import { acknowledge } from "~/features/sync/merge";
import { state } from "~/features/sync/profile";
import type { Ledger } from "./ledger";

const batchSize = 100;
const batchBytes = 900_000;

export class Sender {
  readonly blocked = new Set<string>();
  conflicted = false;

  constructor(
    private readonly db: IDBDatabase,
    private readonly owner: string,
    private readonly ledger: Ledger,
  ) {}

  async sendAll(rows: Entry[]) {
    for (const batch of batches(rows)) {
      await this.send(batch);
    }
  }

  private async send(batch: Entry[]): Promise<void> {
    await transaction(this.db, ["meta"], false, (tx) => this.ledger.confirm(tx));

    const receipt = await this.deliver(batch);

    if (!receipt) {
      return;
    }

    await transaction(this.db, ["meta", "records"], true, async (tx) => {
      await this.ledger.confirm(tx);
      await acknowledge(tx, batch, receipt, (await state(tx)).device.id);
    });
    this.conflicted = receipt.conflicts.length > 0 || this.conflicted;
  }

  private async deliver(batch: Entry[]): Promise<Receipt | null> {
    try {
      return await push(batch, this.owner);
    } catch (error) {
      if (!hasCode(error, "PAYLOAD_TOO_LARGE")) {
        throw error;
      }

      await this.split(batch);

      return null;
    }
  }

  private async split(batch: Entry[]) {
    if (batch.length === 1) {
      this.blocked.add(remoteId(batch[0]));
      return;
    }

    const middle = Math.ceil(batch.length / 2);

    await this.send(batch.slice(0, middle));
    await this.send(batch.slice(middle));
  }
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
