import type { Bucket } from "../objects/assets";
import type { Asset } from "../runtime";

export async function sizes(bucket: Bucket, rows: Asset[]) {
  const known = await snapshot(bucket, rows);

  return known
    ? async (key: string) => known.get(key) ?? null
    : (key: string) => bucket.size(key);
}

export function snapshot(bucket: Bucket, rows: Asset[], legacy = false) {
  return rows.length >= 64 ? bucket.inventory?.(rows, legacy) : undefined;
}
