import { vaultCollectionSchema, vaultIdentifierSchema } from "@atlas/core";
import { fields, type RecordRow } from "../database";
import { recordKey } from "../records";

export interface RecoveryRow {
  owner: string;
  record: RecordRow;
  marker: string;
  conflictId: string;
}

export async function rewriteRow(value: unknown): Promise<RecoveryRow | undefined> {
  const source = fields(value);
  const collection = vaultCollectionSchema.safeParse(source.collection);
  const owner =
    source.owner === "local"
      ? "offline"
      : vaultIdentifierSchema.safeParse(source.owner);
  if (!collection.success || (owner !== "offline" && !owner.success)) {
    return;
  }

  const record = parseValid(source, collection.data);
  if (!record) {
    return;
  }

  const id = owner === "offline" ? owner : owner.data;
  const identity = [
    id,
    record.collection,
    record.recordId,
    record.version,
    record.updatedAt,
    record.deletedAt,
    source.editId,
  ];

  const bytes = new TextEncoder().encode(JSON.stringify(identity));
  const hash = await crypto.subtle.digest("SHA-256", bytes);
  const tag = Array.from(new Uint8Array(hash), (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return {
    owner: id,
    record,
    marker: `rewrite:${tag}`,
    conflictId: `rewrite-${tag}`,
  };
}

function parseValid(source: Record<string, unknown>, type: RecordRow["collection"]) {
  const { recordId, updatedAt, deletedAt, version, deviceId } = source;
  const dirty = source.pending === true;
  if (
    typeof recordId !== "string" ||
    typeof deviceId !== "string" ||
    typeof version !== "number" ||
    !Number.isSafeInteger(version) ||
    version <= 0 ||
    !date(updatedAt) ||
    (deletedAt != null && !date(deletedAt))
  ) {
    return;
  }

  const id = type === "progress" ? recordId.replace(/^lesson:/, "") : recordId;
  if (!(id.trim() && (type === "progress" ? id.length <= 113 : id.length <= 120))) {
    return;
  }

  const [collection, key] = recordKey(type, id);
  return {
    collection,
    recordId: key,
    updatedAt,
    deletedAt: deletedAt ?? null,
    version,
    deviceId,
    dirty,
    value: source.value,
  };
}

function date(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}
