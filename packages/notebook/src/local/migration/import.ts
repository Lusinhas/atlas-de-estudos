import { type Database, fields } from "../database";
import { recordKey } from "../records";
import { legacyEntries } from "./legacy";

type Source = Pick<Storage, "getItem" | "removeItem">;
const storageKey = "atlas-vivo:study:v1";
const marker = "study:migrated:v1";

export function browserStorage(): Storage | undefined {
  try {
    return globalThis.window?.localStorage;
  } catch {
    return undefined;
  }
}

export async function importStudy(db: Database, deviceId: string, storage?: Source) {
  if (!storage || (await db.get("meta", marker))?.value === true) {
    return;
  }

  const source = readSource(storage);

  if (!source) {
    return;
  }

  const tx = db.transaction(["records", "meta"], "readwrite");
  const records = tx.objectStore("records");

  for (const { key, value } of source.entries) {
    if (await records.getKey(key)) {
      continue;
    }

    const data = fields(value);
    const stamp = data.updatedAt ?? data.answeredAt ?? data.completedAt;
    const time = typeof stamp === "string" ? Date.parse(stamp) : Number.NaN;

    await records.add({
      collection: key[0],
      recordId: key[1],
      updatedAt: new Date(Number.isFinite(time) ? time : Date.now()).toISOString(),
      deletedAt: null,
      dirty: true,
      version: 1,
      deviceId,
      value,
    });
  }

  await tx.objectStore("meta").put({ key: marker, value: true });
  await tx.done;

  if (storage.getItem(storageKey) === source.raw) {
    storage.removeItem(storageKey);
  }
}

function readSource(storage: Source) {
  try {
    const raw = storage.getItem(storageKey);

    if (!raw) {
      return null;
    }

    const entries = legacyEntries(raw).map((entry) => ({
      key: recordKey(entry.collection, entry.recordId),
      value: entry.value,
    }));

    return { raw, entries };
  } catch {
    return null;
  }
}
