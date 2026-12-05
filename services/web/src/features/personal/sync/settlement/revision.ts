import type { Entry } from "../../state";
import type { PushResponse } from "../transport";

type RecordId = { recordId: string; collection: string };

export function matches(left: RecordId, right: RecordId) {
  return left.collection === right.collection && left.recordId === right.recordId;
}

export function conflictCopy(entry: Entry): Entry {
  return {
    ...entry,
    collection: "setting",
    recordId: `conflict:${crypto.randomUUID()}`,
    value: {
      recordId: entry.recordId,
      collection: entry.collection,
      value: entry.value,
    },
    deletedAt: null,
    pending: false,
  };
}

export function sameEdit(local: Entry, remote: Entry) {
  return (
    local.version === remote.version &&
    local.updatedAt === remote.updatedAt &&
    local.deviceId === remote.deviceId &&
    local.deletedAt === remote.deletedAt &&
    JSON.stringify(local.value) === JSON.stringify(remote.value)
  );
}

export function replace(existing: Entry | undefined, incoming: Entry) {
  if (!existing) {
    return true;
  }
  if (existing.pending) {
    return false;
  }

  return (
    incoming.version > existing.version ||
    (incoming.version === existing.version && incoming.updatedAt > existing.updatedAt)
  );
}

export function acknowledgement(entry: Entry, result: PushResponse) {
  const applied = result.applied.find((record) => matches(record, entry));

  if (applied) {
    return applied.version;
  }
  if (result.unchanged.some((record) => matches(record, entry))) {
    return entry.version;
  }
}
