import {
  type Database,
  type EntryInput,
  parseCheckpoint,
  type RecordRow,
  type RecordTransaction,
  requireVault,
  writeRecords,
} from "../database";
import { prepareChange, saveChange } from "../revisions";
import { compare, reconcile } from "./merge";

type Reference = Pick<EntryInput, "collection" | "recordId">;
type Mutation<T> = (old: RecordRow | undefined, input: T) => RecordRow | undefined;

export class Records {
  constructor(
    private readonly db: Database,
    private readonly vaultId?: string,
  ) {}

  async list() {
    const tx = this.db.transaction(["records", "meta"]);

    if (this.vaultId) {
      requireVault(this.vaultId, await tx.objectStore("meta").get("vault"));
    }

    return tx.objectStore("records").getAll();
  }

  async pending() {
    const rows = await this.list();

    return rows.filter((row) => row.dirty);
  }

  async edit(input: EntryInput, deviceId: string, remove: boolean, expected?: string) {
    const change = prepareChange(input, deviceId, remove);

    return this.write((tx) => saveChange(tx, change, expected));
  }

  merge(remote: RecordRow[], cursor?: string | null) {
    return this.update(remote, reconcile, cursor);
  }

  acknowledge(sent: RecordRow[]) {
    return this.update(sent, (old, stamp) => {
      if (old?.dirty && compare(old, stamp) === 0) {
        return { ...old, dirty: false };
      }

      return old;
    });
  }

  private update<T extends Reference>(
    entries: T[],
    mutate: Mutation<T>,
    cursor?: string | null,
  ) {
    return this.write(async (tx) => {
      const records = tx.objectStore("records");
      const meta = tx.objectStore("meta");

      for (const entry of entries) {
        const key: [Reference["collection"], string] = [
          entry.collection,
          entry.recordId,
        ];
        const old = await records.get(key);

        const next = mutate(old, entry);

        if (next && next !== old) {
          await records.put(next);
        }
      }

      if (cursor !== undefined) {
        const saved = parseCheckpoint(await meta.get("sync"));

        if (saved.cursor !== cursor) {
          await meta.put({ key: "sync", value: { ...saved, cursor } });
        }
      }
    });
  }

  private write<Result>(operation: (tx: RecordTransaction) => Promise<Result>) {
    return writeRecords(this.db, async (tx) => {
      if (this.vaultId) {
        requireVault(this.vaultId, await tx.objectStore("meta").get("vault"));
      }

      return operation(tx);
    });
  }
}
