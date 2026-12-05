import { type Entry, isObject } from "./contracts";

export function legacyEntry(value: unknown, owner: string | undefined): Entry[] {
  if (
    !isObject(value) ||
    typeof value.collection !== "string" ||
    typeof value.recordId !== "string"
  ) {
    return [];
  }

  return [
    {
      owner: owner ?? "local",
      collection: value.collection,
      recordId: value.recordId,
      value: value.value,
      updatedAt:
        typeof value.updatedAt === "string"
          ? value.updatedAt
          : new Date(0).toISOString(),
      deletedAt: typeof value.deletedAt === "string" ? value.deletedAt : null,
      deviceId: typeof value.deviceId === "string" ? value.deviceId : "legacy",
      version: typeof value.version === "number" ? value.version : 0,
      pending: value.pending === true || value.dirty === true,
    },
  ];
}
