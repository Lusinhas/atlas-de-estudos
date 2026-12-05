import {
  type Entry,
  type LegacyNotebook,
  legacyBelongs,
  type Profile,
  read,
} from "../storage";

export async function copyRecords(
  records: IDBObjectStore,
  profile: Profile,
  legacy: LegacyNotebook,
  copyLocal: boolean,
) {
  const index = records.index("owner");

  if (copyLocal) {
    const [existing, local]: [Entry[], Entry[]] = await Promise.all([
      read(index.getAll(profile.vaultId)),
      read(index.getAll("local")),
    ]);
    const seen = new Set(existing.map(entryKey));
    const unowned = legacyBelongs(legacy, "local") ? legacy.entries : [];

    for (const entry of [...local, ...unowned]) {
      const key = entryKey(entry);

      if (!seen.has(key) && !entry.deletedAt) {
        records.put({
          ...entry,
          owner: profile.vaultId,
          deviceId: profile.device.id,
          version: 1,
          remoteVersion: 0,
          pending: true,
          editId: crypto.randomUUID(),
        });
      }

      seen.add(key);
    }
  } else {
    const existing: Entry[] = await read(index.getAll(profile.vaultId));
    const seen = new Set(existing.map(entryKey));

    for (const entry of legacy.entries) {
      if (seen.has(entryKey(entry))) {
        continue;
      }

      records.put({
        ...entry,
        owner: profile.vaultId,
        remoteVersion: entry.pending ? Math.max(0, entry.version - 1) : entry.version,
        deviceId: entry.pending ? profile.device.id : entry.deviceId,
        editId: entry.pending ? crypto.randomUUID() : undefined,
      });
    }
  }
}

function entryKey(entry: Entry) {
  return JSON.stringify([entry.collection, entry.recordId]);
}
