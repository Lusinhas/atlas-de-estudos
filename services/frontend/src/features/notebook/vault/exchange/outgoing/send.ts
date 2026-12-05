import type { VaultClient } from "~/features/notebook/vault/account";
import { RemoteError } from "~/features/notebook/vault/account";
import { acknowledge, type Receipt } from "./acknowledge";
import type { Prepared } from "./queue";

export class Sender {
  constructor(
    private client: VaultClient,
    private deviceId: string,
  ) {}

  async send(batch: Prepared[]): Promise<void> {
    const identity = this.client.identity;
    let result: Receipt;

    try {
      result = await this.client.request<Receipt>("sync/push", "POST", {
        vaultId: identity.vaultId,
        deviceId: this.deviceId,
        records: batch.map(({ record }) => record),
      });
    } catch (error) {
      if (!(error instanceof RemoteError && error.status === 413 && batch.length > 1)) {
        throw error;
      }

      const midpoint = Math.ceil(batch.length / 2);

      await this.send(batch.slice(0, midpoint));
      await this.send(batch.slice(midpoint));

      return;
    }

    await acknowledge(identity, this.deviceId, batch, result);
  }
}
