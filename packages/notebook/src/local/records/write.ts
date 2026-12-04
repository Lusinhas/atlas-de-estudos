import {
  type Database,
  type EntryInput,
  type RecordRow,
  requireVault,
} from "../database";
import { applyChange, checkRevision, prepareChange } from "../revisions";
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

    await this.update([change], applyChange, expected);
  }

  merge(remote: RecordRow[]) {
    return this.update(remote, reconcile);
  }

  acknowledge(sent: RecordRow[]) {
    return this.update(sent, (old, stamp) => {
      if (old?.dirty && compare(old, stamp) === 0) {
        return { ...old, dirty: false };
      }

      return old;
    });
  }

  private async update<T extends Reference>(
    entries: T[],
    mutate: Mutation<T>,
    expected?: string,
  ) {
    const tx = this.db.transaction(["records", "meta"], "readwrite");
    const records = tx.objectStore("records");

    if (this.vaultId) {
      requireVault(this.vaultId, await tx.objectStore("meta").get("vault"));
    }

    for (const entry of entries) {
      const key: [Reference["collection"], string] = [entry.collection, entry.recordId];
      const old = await records.get(key);

      if (expected !== undefined) {
        await checkRevision(expected, tx.objectStore("meta"), key, old);
      }

      const next = mutate(old, entry);

      if (next && next !== old) {
        await records.put(next);
      }
    }

    await tx.done;
  }
}
