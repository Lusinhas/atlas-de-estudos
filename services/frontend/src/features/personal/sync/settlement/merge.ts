import {
  committed,
  database,
  type Entry,
  type Profile,
  publish,
  read,
} from "../../state";
import type { PushResponse } from "../transport";
import { acknowledgement, conflictCopy, matches, replace, sameEdit } from "./revision";

export async function recordPush(
  profile: Profile,
  sent: Entry[],
  result: PushResponse,
  remote: Entry[],
) {
  if (result.vaultId !== profile.vaultId) {
    throw new Error("Resposta de cofre inválida.");
  }
  const db = await database();
  const transaction = db.transaction("records", "readwrite");
  const done = committed(transaction);
  const store = transaction.objectStore("records");

  for (const entry of sent) {
    const key = [entry.owner, entry.collection, entry.recordId];
    const current: Entry | undefined = await read(store.get(key));

    const conflict = remote.find((record) => matches(record, entry));
    const accepted = acknowledgement(entry, result);
    const version =
      accepted ??
      (conflict && sameEdit(entry, conflict) ? conflict.version : undefined);

    if (!current || current.editId !== entry.editId) {
      if (current?.pending && version !== undefined) {
        store.put({
          ...current,
          remoteVersion: Math.max(current.remoteVersion ?? 0, version),
        });
      }

      continue;
    }

    if (conflict) {
      if (!sameEdit(entry, conflict)) {
        store.put(conflictCopy(entry));
      }
      store.put(conflict);
      continue;
    }

    if (accepted !== undefined) {
      store.put({
        ...entry,
        pending: false,
        version: accepted,
        remoteVersion: accepted,
      });
    }
  }

  await done;
  publish();
}

export async function recordPull(
  profile: Profile,
  entries: Entry[],
  cursor: string | null,
) {
  const db = await database();
  const transaction = db.transaction(["records", "meta"], "readwrite");
  const done = committed(transaction);
  const store = transaction.objectStore("records");
  const meta = transaction.objectStore("meta");
  const current: Profile | undefined = await read(meta.get("profile"));

  if (current?.vaultId === profile.vaultId && current.device.id === profile.device.id) {
    for (const entry of entries) {
      const key = [entry.owner, entry.collection, entry.recordId];
      const existing: Entry | undefined = await read(store.get(key));

      if (replace(existing, entry)) {
        store.put(entry);
      }
    }

    meta.put({ ...current, cursor, lastSyncAt: new Date().toISOString() }, "profile");
  }

  await done;
  publish();
}
