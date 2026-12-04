import { sizes, snapshot } from "../inventory";
import { type Bucket, bytes, file, visit } from "../objects/assets";
import type { Asset } from "../runtime";

export class Transfer {
  readonly errors: string[] = [];
  uploaded = 0;
  copied = 0;
  skipped = 0;

  constructor(
    private readonly root: (asset: Asset) => string,
    private readonly concurrency: number,
  ) {}

  async run(rows: Asset[], client?: Bucket) {
    if (!client) {
      await this.visit(rows, "R2 local", async (asset) => {
        file(this.root(asset), asset);
      });

      return;
    }

    const pending = await this.pending(rows, client);
    const { written, copied } = await this.transfer(pending, client);
    await this.confirm(written, copied, client);
  }

  private async pending(rows: Asset[], client: Bucket) {
    const lookup = await sizes(client, rows);
    const pending: Asset[] = [];

    await this.visit(rows, "Inventário R2", async (asset) => {
      if ((await lookup(asset.key)) === asset.bytes) {
        this.skipped++;
      } else {
        pending.push(asset);
      }
    });

    return pending;
  }

  private async transfer(pending: Asset[], client: Bucket) {
    const legacy = client.copy ? await snapshot(client, pending, true) : undefined;
    const written: Asset[] = [];
    const copied = new Set<string>();

    await this.visit(pending, "Transferência R2", async (asset) => {
      if (
        client.copy &&
        (!legacy || legacy.get(asset.key) === asset.bytes) &&
        (await client.copy(asset.key, asset.bytes))
      ) {
        copied.add(asset.key);
      } else {
        await client.put(asset, bytes(this.root(asset), asset));
      }

      written.push(asset);
    });

    return { written, copied };
  }

  private async confirm(rows: Asset[], copied: Set<string>, client: Bucket) {
    const lookup = await sizes(client, rows);

    await this.visit(rows, "Confirmação R2", async (asset) => {
      if ((await lookup(asset.key)) !== asset.bytes) {
        throw new Error(
          "Arquivo ausente ou com tamanho divergente após a transferência.",
        );
      }

      this.uploaded++;

      if (copied.has(asset.key)) {
        this.copied++;
      }
    });
  }

  private visit(rows: Asset[], label: string, work: (asset: Asset) => Promise<void>) {
    return visit(rows, this.errors, work, this.concurrency, label);
  }
}
