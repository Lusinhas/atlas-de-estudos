import { requireCatalogKey } from "@atlas/storage/catalog";
import { type Asset, digest, message, openAsset } from "../runtime";

export interface Bucket {
  readonly name?: string;
  inventory?(rows: Asset[], legacy?: boolean): Promise<Map<string, number> | undefined>;
  copy?(key: string, expected: number): Promise<boolean>;
  size(key: string): Promise<number | null>;
  put(asset: Asset, body: Buffer): Promise<void>;
  close(): Promise<void>;
}

export function assetChecksum(rows: { key: string; bytes: number }[]) {
  return digest(rows.map((row) => row.key + ":" + row.bytes).sort());
}

export function validateKeys(rows: Asset[]) {
  for (const { key } of rows) {
    requireCatalogKey(key);
  }
}

export function file(root: string, asset: Asset) {
  using opened = openAsset(root, asset.sourcePath, asset.bytes);

  return opened.path;
}

export function bytes(root: string, asset: Asset) {
  using opened = openAsset(root, asset.sourcePath, asset.bytes);

  return opened.read();
}

export async function visit(
  rows: Asset[],
  errors: string[],
  operation: (asset: Asset) => Promise<void>,
  concurrency = 6,
  label = "R2",
) {
  const work = rows.values();
  let done = 0;

  async function worker() {
    for (const asset of work) {
      try {
        await operation(asset);
      } catch (error) {
        errors.push(`${asset.key}: ${message(error)}`);
      }

      done++;

      if (done % 1000 === 0 || done === rows.length) {
        console.error(`${label}: ${done}/${rows.length}`);
      }
    }
  }

  await Promise.all(Array.from({ length: Math.min(rows.length, concurrency) }, worker));
}
