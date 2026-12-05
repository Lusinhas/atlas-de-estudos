import type { VaultCollection } from "@atlas/core";
import { type Database, fields, type NotebookEntry, type RecordRow } from "../database";
import { publicEntry } from "../records/keys";

export interface EntryRevision {
  readonly token: string;
  readonly entry: NotebookEntry | undefined;
  readonly owner?: string | null;
}

export class EntryConflict extends Error {
  constructor(readonly current: EntryRevision) {
    super("Este registro foi alterado desde a última leitura.");
    this.name = "EntryConflict";
  }
}

type Key = [VaultCollection, string];
type Member = { value: unknown } | undefined;
type Metadata = { get(key: string): Promise<Member> };

export async function storedRevision(db: Database, key: Key): Promise<EntryRevision> {
  const tx = db.transaction(["records", "meta"]);
  const row = await tx.objectStore("records").get(key);

  return recordRevision(tx.objectStore("meta"), key, row);
}

export async function checkRevision(
  token: string,
  meta: Metadata,
  key: Key,
  row: RecordRow | undefined,
) {
  const current = await recordRevision(meta, key, row);

  if (token !== current.token) {
    throw new EntryConflict(current);
  }
}

export async function recordRevision(
  meta: Metadata,
  key: Key,
  row: RecordRow | undefined,
): Promise<EntryRevision> {
  const owner = await activeOwner(meta);
  const token = revisionToken(owner, key, row);

  return {
    token,
    entry: row && !row.deletedAt ? publicEntry(row) : undefined,
    owner,
  };
}

export function revisionToken(owner: string | null, key: Key, row?: RecordRow) {
  const stamp = row ? [row.version, row.updatedAt, row.deviceId, row.deletedAt] : null;

  return JSON.stringify([owner, key, stamp]);
}

export async function activeOwner(meta: Metadata, member?: Promise<Member>) {
  const owner = (await meta.get("owner"))?.value;

  if (typeof owner === "string") {
    return owner;
  }

  const vault = await (member ?? meta.get("vault"));
  const id = fields(vault?.value).vaultId;

  return typeof id === "string" ? id : null;
}
