import {
  type Collection,
  database,
  type Entry,
  legacyBelongs,
  legacyNotebook,
  orderEntries,
  type Profile,
  read,
} from "../storage";
import { currentProfile } from "./profile";
import { requireOwner } from "./revision";

export async function notebookEntries() {
  const profile = await currentProfile();
  const owner = profile?.vaultId ?? "local";
  const [stored, legacy] = await Promise.all([
    profileEntries(owner),
    legacyNotebook(profile?.vaultId),
  ]);
  const byKey = new Map(stored.map((entry) => [key(entry), entry]));

  if (legacyBelongs(legacy, owner)) {
    for (const entry of legacy.entries) {
      if (!byKey.has(key(entry))) {
        byKey.set(key(entry), { ...entry, owner });
      }
    }
  }

  return [...byKey.values()].filter((entry) => !entry.deletedAt).sort(orderEntries);
}

export async function profileEntries(owner: string): Promise<Entry[]> {
  const db = await database();

  return read(
    db.transaction("records").objectStore("records").index("owner").getAll(owner),
  );
}

export async function loadPrivate(
  collection: Collection,
  recordId: string,
  expectedOwner?: string,
) {
  const db = await database();
  const transaction = db.transaction(["records", "meta"]);
  const profile: Profile | undefined = await read(
    transaction.objectStore("meta").get("profile"),
  );
  const owner = profile?.vaultId ?? "local";
  requireOwner(owner, expectedOwner);
  const stored: Entry | undefined = await read(
    transaction.objectStore("records").get([owner, collection, recordId]),
  );

  if (stored) {
    return stored.deletedAt ? undefined : stored.value;
  }

  const legacy = await legacyNotebook(profile?.vaultId);

  if (legacyBelongs(legacy, owner)) {
    const old = legacy.entries.find(
      (entry) =>
        entry.collection === collection &&
        entry.recordId === recordId &&
        !entry.deletedAt,
    );

    return old?.value;
  }
}

function key(entry: Entry) {
  return JSON.stringify([entry.collection, entry.recordId]);
}
