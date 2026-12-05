import type { Entry } from "~/features/notebook/local/database";
import { read, transaction } from "~/features/notebook/local/database";
import { database, ensureOwner } from "~/features/notebook/local/profile";
import { connected, type VaultClient } from "~/features/notebook/vault/account";
import { pull } from "./incoming";
import { batches, Sender } from "./outgoing";

class Exchange {
  constructor(
    private client: VaultClient,
    private deviceId: string,
  ) {}

  async run() {
    const remote = await this.client.current();

    if (!remote.devices.some((item) => item.id === this.deviceId)) {
      throw new Error("O vínculo deste aparelho foi removido.");
    }

    const sender = new Sender(this.client, this.deviceId);

    while (true) {
      await pull(this.client, this.deviceId);

      const rows = await this.pending();

      if (!rows.length) {
        return;
      }

      for await (const batch of batches(this.client.identity, rows, this.deviceId)) {
        await sender.send(batch);
      }
    }
  }

  private async pending() {
    return transaction(await database(), ["meta", "records"], false, async (tx) => {
      await ensureOwner(tx, this.client.identity.vaultId);

      const records: Entry[] = await read(tx.objectStore("records").getAll());

      return records.filter((row) => row.dirty);
    });
  }
}

export async function synchronize() {
  const { local, client } = await connected();
  const run = () => new Exchange(client, local.device.id).run();

  if (navigator.locks) {
    await navigator.locks.request(`atlas-sync-${local.owner}`, run);
  } else {
    await run();
  }
}
