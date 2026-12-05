import type { EncryptedRecord } from "@atlas/core";

const bindLimit = 2_000_000;
const utf8 = new TextEncoder();

export function mutationInputs(records: EncryptedRecord[]) {
  const batches: string[] = [];
  let entries: string[] = [];
  let bytes = 2;

  for (const record of records) {
    const entry = JSON.stringify(record);
    const size = utf8.encode(entry).length;

    if (entries.length && bytes + 1 + size > bindLimit) {
      batches.push(`[${entries.join(",")}]`);
      entries = [];
      bytes = 2;
    }

    bytes += size + (entries.length ? 1 : 0);
    entries.push(entry);
  }

  batches.push(`[${entries.join(",")}]`);

  return batches;
}
