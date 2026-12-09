import type { Entry } from "~/features/sync/database";

export function entry(
  collection: string,
  value: Entry["value"],
  recordId = `${collection}:1`,
): Entry {
  return {
    collection,
    recordId,
    value,
    deviceId: "aparelho",
    updatedAt: "2026-12-08T10:00:00Z",
    deletedAt: null,
    dirty: false,
    version: 1,
    baseVersion: 1,
  };
}

export function lesson(title: string) {
  const value = { lessonId: "unidades", completed: true, title };

  return entry("progress", value, "lesson:unidades");
}

export function activity(title: string, kind?: string, id = "item") {
  const value = { trainingId: id, completed: true, title, activity: kind };

  return entry("progress", value, `training:${id}`);
}
