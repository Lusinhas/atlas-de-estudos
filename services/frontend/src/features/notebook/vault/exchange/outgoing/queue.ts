import type { Entry } from "~/features/notebook/local/database";
import type { Envelope } from "~/features/notebook/vault/exchange/records";
import { seal } from "~/features/notebook/vault/exchange/records";
import type { Identity } from "~/features/notebook/vault/identity";
import { utf8 } from "~/features/notebook/vault/identity";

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
