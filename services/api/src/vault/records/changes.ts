import type { EncryptedRecord } from "@atlas/core";

import type { Row } from "../../runtime";

export function classify(input: EncryptedRecord[], applied: Row[], rows: Row[]) {
  const found = new Map(rows.map((row) => [key(row), row]));
  const changed = new Set(applied.map(key));
  const unchanged = [];
  const conflicts = [];

  for (const record of input) {
    if (changed.has(key(record))) {
      continue;
    }

    const server = found.get(key(record));
    const ref = { collection: record.collection, recordId: record.recordId };

    if (
      server?.version === record.version &&
      server.iv === record.iv &&
      server.ciphertext === record.ciphertext &&
      server.updatedAt === record.updatedAt &&
      server.deviceId === record.deviceId &&
      server.deletedAt === (record.deletedAt ?? null)
    ) {
      unchanged.push(ref);
    } else {
      conflicts.push({ ...ref, server });
    }
  }

  return { applied, unchanged, conflicts };
}

function key(record: { collection: string; recordId: string } | Row) {
  return JSON.stringify([record.collection, record.recordId]);
}
