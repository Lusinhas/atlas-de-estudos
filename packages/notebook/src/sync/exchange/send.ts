import {
  type EncryptedRecord,
  encryptSyncRecord,
  type SyncPushResponseDto,
} from "@atlas/core";
import type { RecordRow } from "../../local";
import { PushTooLarge } from "../network";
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
  const { credentials, device } = session;
  const encrypted = await Promise.all(
    rows.map((row) =>
      encryptSyncRecord({ ...credentials, ...row, deviceId: device.id }),
    ),
  );

  await deliver(session, rows, encrypted);
}

async function deliver(
  session: Session,
  rows: RecordRow[],
  encrypted: EncryptedRecord[],
): Promise<void> {
  const { credentials, device, records, remote } = session;
  if (encrypted.length > 1 && wireSize(encrypted) > 1_499_000) {
    return split(session, rows, encrypted);
  }

  const result = await remote.push(device.id, encrypted).catch((error: unknown) => {
    if (error instanceof PushTooLarge && encrypted.length > 1) {
      return null;
    }

    throw error;
  });
  if (!result) {
    return split(session, rows, encrypted);
  }

  verifyVault(credentials.vaultId, result.vaultId);
  const confirmed = classify(rows, result);

  const conflicts = await Promise.all(
    result.conflicts.map(({ server }) => decode(credentials, server)),
  );

  await records.merge(conflicts);
  await records.acknowledge(confirmed);
}

async function split(
  session: Session,
  rows: RecordRow[],
  encrypted: EncryptedRecord[],
) {
  const middle = Math.floor(encrypted.length / 2);
  await deliver(session, rows.slice(0, middle), encrypted.slice(0, middle));
  await deliver(session, rows.slice(middle), encrypted.slice(middle));
}

function wireSize(records: EncryptedRecord[]) {
  return new TextEncoder().encode(JSON.stringify(records)).byteLength;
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
