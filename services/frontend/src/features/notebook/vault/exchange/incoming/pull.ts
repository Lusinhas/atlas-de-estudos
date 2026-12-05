import { transaction } from "~/features/notebook/local/database";
import { database, ensureOwner } from "~/features/notebook/local/profile";
import type { VaultClient } from "~/features/notebook/vault/account";
import type { Envelope } from "~/features/notebook/vault/exchange/records";
import { unseal } from "~/features/notebook/vault/exchange/records";
import { receive } from "./merge";

interface Batch {
  records: Envelope[];
  hasMore: boolean;
  nextCursor: string | null;
}

export async function pull(client: VaultClient, deviceId: string) {
  const identity = client.identity;
  const db = await database();
  let cursor =
    (await transaction(db, ["meta"], false, (tx) => ensureOwner(tx, identity.vaultId)))
      .sync?.cursor ?? "";

  while (true) {
    const query = new URLSearchParams({ deviceId: deviceId });

    if (cursor) {
      query.set("cursor", cursor);
    }

    const page = await client.request<Batch>(
      "sync/pull",
      "GET",
      undefined,
      query.toString(),
    );
    const rows = await Promise.all(page.records.map((row) => unseal(identity, row)));
    await transaction(db, ["meta", "records"], true, async (tx) => {
      await ensureOwner(tx, identity.vaultId);

      for (const row of rows) {
        await receive(tx, row, deviceId);
      }

      tx.objectStore("meta").put({
        key: "sync",
        value: {
          cursor: page.nextCursor || cursor || null,
          lastSyncAt: new Date().toISOString(),
        },
      });
    });

    if (!page.hasMore) {
      break;
    }

    if (!page.nextCursor || page.nextCursor === cursor) {
      throw new Error("A sincronização foi interrompida. Tente novamente.");
    }

    cursor = page.nextCursor;
  }
}
