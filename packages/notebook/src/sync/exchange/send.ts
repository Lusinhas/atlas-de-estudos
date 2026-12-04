import { encryptSyncRecord, type SyncPushResponseDto } from "@atlas/core";
import type { RecordRow } from "../../local";
import { decode, type Session, verifyVault } from "./context";

type Reference = Pick<RecordRow, "collection" | "recordId">;

export async function send(session: Session) {
  const pending = await session.records.pending();

  for (let start = 0; start < pending.length; start += 16) {
    const batch = pending.slice(start, start + 16);

    await upload(session, batch);
  }

  return pending.length;
}

async function upload(session: Session, rows: RecordRow[]) {
  const { credentials, device, records, remote } = session;
  const encrypted = await Promise.all(
    rows.map((row) => encryptSyncRecord({ ...credentials, ...row })),
  );

  const result = await remote.push(device.id, encrypted);

  verifyVault(credentials.vaultId, result.vaultId);
  const confirmed = classify(rows, result);

  const conflicts = await Promise.all(
    result.conflicts.map(({ server }) => decode(credentials, server)),
  );

  await records.merge(conflicts);
  await records.acknowledge(confirmed);
}

function classify(rows: RecordRow[], report: SyncPushResponseDto) {
  const replies = [...report.applied, ...report.unchanged, ...report.conflicts];
  const expected = new Set(rows.map(key));

  if (
    replies.length !== expected.size ||
    replies.some((row) => !expected.delete(key(row))) ||
    report.conflicts.some((row) => key(row) !== key(row.server))
  ) {
    throw new Error("Confirmação de envio incompleta.");
  }

  const confirmed = new Set([...report.applied, ...report.unchanged].map(key));

  return rows.filter((row) => confirmed.has(key(row)));
}

function key(row: Reference) {
  return JSON.stringify([row.collection, row.recordId]);
}
