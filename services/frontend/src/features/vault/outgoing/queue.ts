import type { Entry } from "~/features/notebook/database";
import type { Identity } from "~/features/vault/identity";
import { utf8 } from "~/features/vault/identity";
import type { Envelope } from "~/features/vault/records";
import { seal } from "~/features/vault/records";

export interface Prepared {
  entry: Entry;
  record: Envelope;
}

export async function* batches(identity: Identity, rows: Entry[], deviceId: string) {
  let batch: Prepared[] = [];
  let length = 0;

  for (const original of rows) {
    const entry = { ...original, deviceId };
    const record = await seal(identity, entry);
    const bytes = utf8.encode(JSON.stringify(record)).byteLength + 1;

    if (batch.length && (length + bytes > 1_490_000 || batch.length >= 500)) {
      yield batch;
      batch = [];
      length = 0;
    }

    batch.push({ entry, record });
    length += bytes;
  }

  if (batch.length) {
    yield batch;
  }
}
