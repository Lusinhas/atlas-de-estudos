import type { VaultCollection } from "@atlas/core";
import {
  type EntryInput,
  type EntryRevision,
  localDevice,
  type NotebookEntry,
  publicEntry,
  Records,
  recordKey,
  storedRevision,
} from "../../../local";
import { refresh } from "../updates/refresh";
import { changed } from "../updates/state";
import { database } from "./storage";

export async function readEntry(
  collection: VaultCollection,
  recordId: string,
): Promise<NotebookEntry | undefined> {
  const key = recordKey(collection, recordId);
  const db = await database();
  const row = await db.get("records", key);

  if (!row || row.deletedAt) {
    return undefined;
  }

  return publicEntry(row);
}

export async function readRevision(
  collection: VaultCollection,
  recordId: string,
): Promise<EntryRevision> {
  const key = recordKey(collection, recordId);
  const db = await database();

  return storedRevision(db, key);
}

export async function writeEntry(input: EntryInput, expected?: string): Promise<void> {
  await writeEntryRevision(input, expected);
}

export function writeEntryRevision(input: EntryInput, expected?: string) {
  return save(input, false, expected);
}

export async function removeEntry(
  collection: VaultCollection,
  recordId: string,
  expected?: string,
) {
  await removeEntryRevision(collection, recordId, expected);
}

export function removeEntryRevision(
  collection: VaultCollection,
  recordId: string,
  expected?: string,
) {
  return save({ collection, recordId, value: null }, true, expected);
}

async function save(input: EntryInput, remove: boolean, expected?: string) {
  const db = await database();
  const device = await localDevice(db);

  const revision = await new Records(db).edit(input, device.id, remove, expected);
  changed("edit");
  await refresh();

  return revision;
}
