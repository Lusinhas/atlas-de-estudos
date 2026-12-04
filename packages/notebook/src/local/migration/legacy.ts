import type { VaultCollection } from "@atlas/core";
import { type EntryInput, fields } from "../database";

const groups = [
  ["answers", "answer"],
  ["lessons", "progress"],
  ["drafts", "essay"],
  ["trainings", "training"],
  ["checklist", "setting"],
] as const satisfies readonly (readonly [string, VaultCollection])[];

export function legacyEntries(raw: string): EntryInput[] {
  const document = fields(JSON.parse(raw));
  const entries: EntryInput[] = [];

  for (const [group, collection] of groups) {
    for (const [id, value] of Object.entries(fields(document[group]))) {
      const answer = fields(value).questionId;

      const key = collection === "answer" && typeof answer === "string" ? answer : id;
      const recordId = collection === "setting" ? `checklist:${key}` : key;

      entries.push({ collection, recordId, value });
    }
  }

  if (Array.isArray(document.notes)) {
    for (const value of document.notes) {
      const { id } = fields(value);

      if (typeof id === "string") {
        entries.push({ collection: "note", recordId: id, value });
      }
    }
  }

  return entries;
}
