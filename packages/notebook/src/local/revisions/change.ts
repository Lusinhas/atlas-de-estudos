import type { EntryInput, RecordRow, RecordTransaction } from "../database";
import { recordKey } from "../records/keys";
import { canonicalValue } from "../records/value";
import { checkRevision, recordRevision } from "./snapshot";

export function prepareChange(input: EntryInput, deviceId: string, remove: boolean) {
  const [collection, recordId] = recordKey(input.collection, input.recordId);
  const value = remove ? null : canonicalValue(input.value);

  return { collection, recordId, value, deviceId };
}

export function applyChange(
  previous: RecordRow | undefined,
  change: ReturnType<typeof prepareChange>,
): RecordRow {
  const previousTime = previous ? Date.parse(previous.updatedAt) + 1 : 0;
  const updatedAt = new Date(Math.max(previousTime, Date.now())).toISOString();

  return {
    ...change,
    updatedAt,
    deletedAt: change.value === null ? updatedAt : null,
    version: (previous?.version ?? 0) + 1,
    dirty: true,
  };
}

export async function saveChange(
  tx: RecordTransaction,
  change: ReturnType<typeof prepareChange>,
  expected?: string,
) {
  const records = tx.objectStore("records");
  const meta = tx.objectStore("meta");
  const key: [EntryInput["collection"], string] = [change.collection, change.recordId];
  const old = await records.get(key);

  if (expected !== undefined) {
    await checkRevision(expected, meta, key, old);
  }

  const next = applyChange(old, change);
  await records.put(next);

  return recordRevision(meta, key, next);
}
