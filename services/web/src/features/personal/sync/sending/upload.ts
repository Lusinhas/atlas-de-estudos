import { type Entry, type Profile, profileEntries } from "../../state";
import { decrypt, encrypt, type VaultKeys, type WireRecord } from "../cipher";
import { recordPush } from "../settlement";
import { push, SyncError } from "../transport";

const batchSize = 16;
const bodyLimit = 1_000_000;

export async function upload(profile: Profile, keys: VaultKeys) {
  const pending = (await profileEntries(profile.vaultId)).filter(
    (entry) => entry.pending,
  );

  for (let offset = 0; offset < pending.length; offset += batchSize) {
    const entries = pending.slice(offset, offset + batchSize);
    const records = await Promise.all(entries.map((entry) => encrypt(entry, keys)));

    await send(profile, keys, entries, records);
  }
}

async function send(
  profile: Profile,
  keys: VaultKeys,
  entries: Entry[],
  records: WireRecord[],
) {
  const bytes = new TextEncoder().encode(JSON.stringify(records)).byteLength;
  if (bytes > bodyLimit) {
    await split(profile, keys, entries, records);
    return;
  }

  try {
    const result = await push(keys, profile.device.id, records);
    const conflicts = await Promise.all(
      result.conflicts.map((item) => decrypt(item.server, keys)),
    );

    await recordPush(profile, entries, result, conflicts);
  } catch (error) {
    if (!(error instanceof SyncError) || error.status !== 413) {
      throw error;
    }

    await split(profile, keys, entries, records);
  }
}

async function split(
  profile: Profile,
  keys: VaultKeys,
  entries: Entry[],
  records: WireRecord[],
) {
  if (entries.length <= 1) {
    throw new Error("Um registro do caderno excede o tamanho de sincronização.");
  }

  const middle = Math.floor(entries.length / 2);
  await send(profile, keys, entries.slice(0, middle), records.slice(0, middle));
  await send(profile, keys, entries.slice(middle), records.slice(middle));
}
