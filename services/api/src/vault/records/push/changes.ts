import type { EncryptedRecord } from "@atlas/core";
import { authorizedDevice } from "../../account/access";
import { fields } from "../pull/projection";

const pageBytes = 16 * 1024 * 1024;
const rpcPageBytes = 33_100_000;
const recordBytes = [
  "collection",
  "record_id",
  "ciphertext",
  "iv",
  "updated_at",
  "deleted_at",
  "device_id",
  "server_updated_at",
]
  .map((column) => `octet_length(json_quote(r.${column}))`)
  .join("+");

type Identity = Pick<EncryptedRecord, "collection" | "recordId">;
export type Reference = Identity & { serverUpdatedAt: string };
export type Applied = Reference & { version: number };
export type Written = Applied & { applied: number };

export interface Report {
  applied: Applied[];
  unchanged: Identity[];
  conflicts: Reference[];
}

export function classify(input: Identity[], written: Written[], markers: Reference[]) {
  const matched = new Map(written.map((row) => [key(row), row]));
  const latest = new Map(markers.map((row) => [key(row), row]));
  const report: Report = { applied: [], unchanged: [], conflicts: [] };

  for (const { collection, recordId } of input) {
    const identity = { collection, recordId };
    const id = key(identity);
    const write = matched.get(id);

    if (write?.applied) {
      report.applied.push({
        ...identity,
        version: write.version,
        serverUpdatedAt: write.serverUpdatedAt,
      });
    } else if (write) {
      report.unchanged.push(identity);
    } else {
      const marker = latest.get(id);

      if (!marker) {
        throw new Error("O D1 não confirmou uma alteração do cofre.");
      }

      report.conflicts.push(marker);
    }
  }

  return report;
}

function key(record: Identity) {
  return JSON.stringify([record.collection, record.recordId]);
}

export async function loadConflicts(
  db: D1DatabaseSession,
  id: string,
  device: string,
  refs: Reference[],
  minimum: number,
) {
  const keys = refs.map((row) => [row.collection, row.recordId, row.serverUpdatedAt]);
  const result = await db
    .prepare(`WITH candidates AS MATERIALIZED (
      SELECT r.rowid, wanted.key AS position, 256+${recordBytes} AS bytes
      FROM json_each(?) wanted CROSS JOIN vault_records r
      ON r.vault_id=? AND r.collection=wanted.value->>0 AND r.record_id=wanted.value->>1
      WHERE r.server_updated_at>=wanted.value->>2 AND ${authorizedDevice}
    ), ranked AS (
      SELECT rowid,position,sum(bytes) OVER (ORDER BY position) AS used FROM candidates
    )
    SELECT ${fields},position FROM ranked CROSS JOIN vault_records
    ON vault_records.rowid=ranked.rowid
    WHERE used<=? AND (used<=? OR position<?) ORDER BY position`)
    .bind(JSON.stringify(keys), id, id, device, rpcPageBytes, pageBytes, minimum)
    .all<EncryptedRecord & Reference & { position: number }>();

  return result.results;
}
