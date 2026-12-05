import type { VaultCollection } from "@atlas/core";
import type { IDBPTransaction } from "idb";
import { applyChange, type NotebookSchema, prepareChange } from "../../local";

export type Mode = "readonly" | "readwrite";
export type Scope = ["records", "meta"];
type Transaction = IDBPTransaction<NotebookSchema, Scope, Mode>;

export class StudyStore {
  updated = false;

  constructor(
    private readonly tx: Transaction,
    readonly owner: string | null,
    private readonly deviceId?: string,
  ) {}

  async get(key: string) {
    const row = await this.tx.objectStore("records").get(["setting", key]);

    return row && !row.deletedAt ? row.value : undefined;
  }

  async rows(collection: VaultCollection, prefix = "") {
    const range = IDBKeyRange.bound(
      [collection, prefix],
      [collection, `${prefix}\uffff`],
    );
    const rows = await this.tx.objectStore("records").getAll(range);

    return rows.filter((row) => !row.deletedAt);
  }

  keys(collection: VaultCollection) {
    const range = IDBKeyRange.bound([collection, ""], [collection, "\uffff"]);

    return this.tx.objectStore("records").getAllKeys(range);
  }

  async put(recordId: string, value: unknown) {
    if (!this.deviceId) {
      throw new Error("O caderno não está disponível para edição.");
    }

    const records = this.tx.objectStore("records");
    const old = await records.get(["setting", recordId]);
    const change = prepareChange(
      { collection: "setting", recordId, value },
      this.deviceId,
      false,
    );

    if (!records.put) {
      throw new Error("O caderno está em modo de leitura.");
    }

    await records.put(applyChange(old, change));
    this.updated = true;
  }
}
