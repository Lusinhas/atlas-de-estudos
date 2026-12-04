import { z } from "zod";
import { quantity } from "./primitives";

export const mediaSummary = z.object({ count: quantity, bytes: quantity });

export function verifyMedia(
  assets: readonly { key: string; bytes: number }[],
  expected: z.infer<typeof mediaSummary>,
): void {
  if (assets.length !== expected.count) {
    throw new Error("Quantidade de ativos divergente em assets.ndjson.");
  }

  const keys = new Set<string>();
  let bytes = 0;

  for (const asset of assets) {
    if (keys.has(asset.key)) {
      throw new Error(`Chave de ativo repetida em assets.ndjson: ${asset.key}`);
    }

    keys.add(asset.key);
    bytes += asset.bytes;
  }

  if (bytes !== expected.bytes) {
    throw new Error("Total de bytes divergente em assets.ndjson.");
  }
}
