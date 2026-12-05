import type { Database } from "../database";

export const offlineOwner = "offline";

export class Collection {
  readonly transaction;
  readonly meta;
  private readonly records;
  private readonly archives;

  constructor(db: Database) {
    this.transaction = db.transaction(["meta", "records", "archives"], "readwrite");
    this.meta = this.transaction.objectStore("meta");
    this.records = this.transaction.objectStore("records");
    this.archives = this.transaction.objectStore("archives");
  }

  async select(owner: string, deviceId: string) {
    const previous = (await this.meta.get("owner"))?.value;

    if (previous === undefined) {
      await this.adopt(deviceId);
    } else if (typeof previous !== "string") {
      throw new Error("A identificação do caderno local é inválida.");
    } else if (previous !== owner) {
      await this.switch(previous, owner);
    }

    await this.meta.put({ key: "owner", value: owner });
  }

  async disconnect(owner: string) {
    if (await this.archives.index("owner").getKey(offlineOwner)) {
      await this.switch(owner, offlineOwner);
      await this.meta.put({ key: "owner", value: offlineOwner });
    } else {
      await this.meta.put({ key: "owner", value: owner });
    }
  }

  async restore(owner: string) {
    const previous = (await this.meta.get("owner"))?.value ?? offlineOwner;

    if (typeof previous !== "string") {
      throw new Error("A identificação do caderno local é inválida.");
    }

    if (previous === owner) {
      return;
    }

    if (owner !== offlineOwner && !(await this.archives.index("owner").getKey(owner))) {
      throw new Error("Este caderno não está disponível neste navegador.");
    }

    await this.switch(previous, owner);
    await this.meta.put({ key: "owner", value: owner });
  }

  private async adopt(deviceId: string) {
    let row = await this.records.openCursor();

    while (row) {
      await row.update({ ...row.value, deviceId, dirty: true });
      row = await row.continue();
    }
  }

  private async switch(previous: string, next: string) {
    let row = await this.records.openCursor();

    while (row) {
      await this.archives.put({ ...row.value, owner: previous });
      await row.delete();
      row = await row.continue();
    }

    let archived = await this.archives.index("owner").openCursor(next);

    while (archived) {
      const { owner: _, ...record } = archived.value;

      await this.records.put(record);
      await archived.delete();
      archived = await archived.continue();
    }
  }
}
