import { requireCatalogKey } from "@atlas/storage/catalog";
import { type Asset, digest, message } from "../runtime";

export type TransferAsset = Asset & { location?: string; published?: boolean };

export interface Bucket {
  readonly name: string;
  inventory?(
    rows: TransferAsset[],
    legacy?: boolean,
  ): Promise<Map<string, number> | undefined>;
  copy?(key: string, expected: number, location?: string): Promise<boolean>;
  verify(
    key: string,
    expected: number,
    location?: string,
  ): Promise<"valid" | "missing" | "corrupt">;
  size(key: string, location?: string): Promise<number | null>;
  put(asset: TransferAsset, body: Buffer): Promise<void>;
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

export async function visit<T extends Asset>(
  rows: T[],
  errors: string[],
  operation: (asset: T) => Promise<void>,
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
