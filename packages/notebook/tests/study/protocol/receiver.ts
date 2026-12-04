import { encryptSyncRecord } from "@atlas/core";
import { database } from "../../../src/app/client/local/storage";
import { refresh } from "../../../src/app/client/updates/refresh";
import type { Database } from "../../../src/local";
import { prepare, receive, type Session, unlock } from "../../../src/sync";
import { intercept, stamp } from "../../support";

type Meta = { key: string; value: unknown };

export class Receiver {
  private page: unknown[] = [];
  requests = 0;
  enabled = true;

  private constructor(
    private readonly db: Database,
    private readonly session: Session,
    private readonly previous: (Meta | undefined)[],
  ) {
    intercept(() => {
      this.requests++;

      if (!this.enabled) {
        throw new Error("Rede desabilitada.");
      }

      return {
        vaultId: session.credentials.vaultId,
        records: this.page,
        hasMore: false,
        nextCursor: String(this.requests),
      };
    });
  }

  static async open() {
    const db = await database();
    const previous = await Promise.all([
      db.get("meta", "vault"),
      db.get("meta", "sync"),
    ]);
    const { phrase, credentials } = await prepare();
    await db.put("meta", {
      key: "vault",
      value: { phrase, vaultId: credentials.vaultId, createdAt: stamp },
    });

    return new Receiver(db, await unlock(db), previous);
  }

  async pull(
    key: string,
    value: unknown,
    version: number,
    collection: "progress" | "setting" = "setting",
    deletedAt: string | null = null,
  ) {
    const row = await encryptSyncRecord({
      ...this.session.credentials,
      collection,
      recordId: key,
      deviceId: "segundo-aparelho",
      version,
      updatedAt: stamp,
      deletedAt,
      value,
    });
    this.page = [{ ...row, serverUpdatedAt: stamp }];

    await receive(this.session);
    await refresh();
  }

  async close() {
    const tx = this.db.transaction("meta", "readwrite");
    await tx.store.delete("vault");
    await tx.store.delete("sync");

    for (const row of this.previous) {
      if (row) {
        await tx.store.put(row);
      }
    }

    await tx.done;
    await refresh();
  }
}
