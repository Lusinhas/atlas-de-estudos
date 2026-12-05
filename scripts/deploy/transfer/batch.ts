import { inspectRegistered, sizes, snapshot } from "../inventory";
import { readMedia } from "../media";
import { type Bucket, type TransferAsset, visit } from "../objects/assets";

export class Transfer {
  readonly errors: string[] = [];
  uploaded = 0;
  copied = 0;
  skipped = 0;
  existingVerified = 0;

  constructor(
    private readonly root: string,
    private readonly concurrency: number,
    private readonly uncertain: Set<string>,
  ) {}

  async run(rows: TransferAsset[], client: Bucket) {
    const pending = await this.pending(rows, client);
    const { written, copied } = await this.transfer(pending, client);
    await this.confirm(written, copied, client);
  }

  private async pending(rows: TransferAsset[], client: Bucket) {
    const checked = rows.filter(({ published }) => published !== false);
    const inspect = await inspectRegistered(client, checked);
    const pending = rows.filter(({ published }) => published === false);

    await this.visit(checked, "Inventário R2", async (asset) => {
      if (await inspect(asset)) {
        this.existingVerified++;
      }

      this.skipped++;
    });

    return pending;
  }

  private async transfer(pending: TransferAsset[], client: Bucket) {
    const legacy = client.copy ? await snapshot(client, pending, true) : undefined;
    const written: TransferAsset[] = [];
    const copied = new Set<string>();

    await this.visit(pending, "Transferência R2", async (asset) => {
      const copy = client.copy?.bind(client);

      if (
        copy &&
        (!legacy || legacy.get(asset.key) === asset.bytes) &&
        (await this.write(asset, () => copy(asset.key, asset.bytes, asset.location)))
      ) {
        copied.add(asset.key);
      } else {
        const body = readMedia(this.root, asset);
        await this.write(asset, () => client.put(asset, body));
      }

      written.push(asset);
    });

    return { written, copied };
  }

  private async write<Result>(asset: TransferAsset, put: () => Promise<Result>) {
    const { location } = asset;

    if (location) {
      this.uncertain.add(location);
    }

    const result = await put();

    if (location) {
      this.uncertain.delete(location);
    }

    return result;
  }

  private async confirm(rows: TransferAsset[], copied: Set<string>, client: Bucket) {
    const lookup = await sizes(client, rows);

    await this.visit(rows, "Confirmação R2", async (asset) => {
      if ((await lookup(asset)) !== asset.bytes) {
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

  private visit(
    rows: TransferAsset[],
    label: string,
    work: (asset: TransferAsset) => Promise<void>,
  ) {
    return visit(rows, this.errors, work, this.concurrency, label);
  }
}
