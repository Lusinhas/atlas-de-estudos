import { literal } from "../database/sql/value";

export function batches<T>(keys: T[], statement: (json: string) => string) {
  const updates: string[] = [];
  let batch: T[] = [];
  let bytes = 0;

  for (const key of keys) {
    const cost = Buffer.byteLength(literal([key])) + 1;

    if (cost > 80_000) {
      throw new Error("Chave de origem excede o limite de uma instrução D1.");
    }

    if (bytes + cost > 80_000) {
      updates.push(statement(literal(batch)));
      batch = [];
      bytes = 0;
    }

    batch.push(key);
    bytes += cost;
  }

  if (batch.length) {
    updates.push(statement(literal(batch)));
  }

  return updates;
}
