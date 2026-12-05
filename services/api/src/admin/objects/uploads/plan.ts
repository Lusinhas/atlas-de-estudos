import { type Environment, Failure, type Row } from "../../../runtime";
import { checkObject, generations, withGeneration } from "../catalog";

export interface ObjectDraft {
  record: Row;
  key: string;
  bytes: Uint8Array<ArrayBuffer>;
  mime: string;
}

export interface ObjectUpload {
  draft: ObjectDraft;
  location: string;
}

export async function planObjects(env: Environment, drafts: ObjectDraft[]) {
  const keys = drafts.map(({ key }) => key);

  if (new Set(keys).size !== keys.length) {
    throw new Failure(409, "ASSET_CONFLICT", "Chave de mídia repetida no pacote.");
  }

  const snapshots = await generations(env.DB, keys);
  const records: Row[] = [];
  const uploads: ObjectUpload[] = [];

  for (const draft of drafts) {
    const { record, key, bytes } = draft;
    const snapshot = snapshots.get(key);

    if (!snapshot || (snapshot.id !== null && snapshot.id !== record.id)) {
      throw new Failure(409, "ASSET_CONFLICT", "Já existe um arquivo com essa chave.");
    }

    if (snapshot.location && (await checkObject(env.R2, snapshot.location, bytes))) {
      records.push(withGeneration(record, snapshot, snapshot.location));
    } else {
      const location = `@atlas/upload/${crypto.randomUUID()}`;
      records.push(withGeneration(record, snapshot, location));
      uploads.push({ draft, location });
    }
  }

  return { records, uploads };
}
