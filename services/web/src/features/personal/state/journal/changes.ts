import { recordReviewAttempt } from "../review";
import {
  type Collection,
  committed,
  database,
  type Entry,
  legacyBelongs,
  legacyNotebook,
  type Profile,
  publish,
  read,
} from "../storage";

import {
  type Change,
  nextRecord,
  type Revision,
  requireOwner,
  requireRevision,
} from "./revision";

export async function savePrivate(
  collection: Collection,
  recordId: string,
  value: unknown,
  expectedOwner?: string,
  revision?: Revision,
) {
  await writeEntry({ collection, recordId, value, expectedOwner, revision });
}

export async function removePrivate(
  collection: Collection,
  recordId: string,
  expectedOwner?: string,
  revision?: Revision,
) {
  await writeEntry({
    collection,
    recordId,
    value: null,
    expectedOwner,
    revision,
    removed: true,
  });
}

export function saveOnce(
  collection: Collection,
  recordId: string,
  value: unknown,
  expectedOwner: string,
) {
  return writeEntry({ collection, recordId, value, expectedOwner, once: true });
}

async function writeEntry(change: Change) {
  const legacy =
    change.revision && !change.revision.editId
      ? await legacyNotebook(
          change.expectedOwner === "local" ? undefined : change.expectedOwner,
        )
      : undefined;
  const db = await database();
  const transaction = db.transaction(["records", "meta"], "readwrite");
  const done = committed(transaction);
  const records = transaction.objectStore("records");
  const profile: Profile | undefined = await read(
    transaction.objectStore("meta").get("profile"),
  );
  const owner = profile?.vaultId ?? "local";
  requireOwner(owner, change.expectedOwner);
  const key = [owner, change.collection, change.recordId];
  const previous: Entry | undefined = await read(records.get(key));

  if (change.once && previous && !previous.deletedAt) {
    return false;
  }

  const base =
    previous ??
    (legacy && legacyBelongs(legacy, owner)
      ? legacy.entries.find(
          (item) =>
            item.collection === change.collection && item.recordId === change.recordId,
        )
      : undefined);
  requireRevision(base, change.revision);
  const entry = nextRecord(change, owner, profile, base);
  records.put(entry);

  if (change.collection === "answer" && !change.removed) {
    await recordReviewAttempt(records, entry);
  }

  await done;
  publish();

  return true;
}
