import { mediaDigest } from "@atlas/storage/catalog";
import type { Bucket, TransferAsset } from "../objects/assets";

export async function sizes(bucket: Bucket, rows: TransferAsset[]) {
  const known = await snapshot(bucket, rows);

  return known
    ? async ({ key }: TransferAsset) => known.get(key) ?? null
    : ({ key, location }: TransferAsset) => bucket.size(key, location);
}

export function snapshot(bucket: Bucket, rows: TransferAsset[], legacy = false) {
  return rows.length >= 64 ? bucket.inventory?.(rows, legacy) : undefined;
}

export async function inspectRegistered(client: Bucket, rows: TransferAsset[]) {
  const lookup = await sizes(
    client,
    rows.filter(({ key }) => !mediaDigest(key)),
  );

  return async (asset: TransferAsset) => {
    if (!mediaDigest(asset.key)) {
      if ((await lookup(asset)) !== asset.bytes) {
        throw new Error("Mídia cadastrada ausente ou com tamanho divergente no R2.");
      }

      return false;
    }

    const status = await client.verify(asset.key, asset.bytes, asset.location);

    if (status === "corrupt") {
      throw new Error("Mídia cadastrada no R2 com conteúdo divergente da chave.");
    }

    if (status === "missing") {
      throw new Error("Mídia cadastrada ausente no R2.");
    }

    return true;
  };
}
