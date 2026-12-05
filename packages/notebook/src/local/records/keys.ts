import { type VaultCollection, vaultCollectionSchema } from "@atlas/core";
import type { NotebookEntry, RecordRow } from "../database";

export function recordKey(
  collection: VaultCollection,
  id: string,
): [VaultCollection, string] {
  const prefix = collection === "progress" ? "lesson:" : "";
  const recordId = prefix + id;

  if (!vaultCollectionSchema.safeParse(collection).success || !id.trim()) {
    throw new Error("Registro de estudo inválido.");
  }

  if (recordId.length > 120) {
    throw new Error("Identificador de estudo muito longo.");
  }

  return [collection, recordId];
}

export function publicEntry(row: RecordRow): NotebookEntry {
  const { collection, value, updatedAt } = row;
  const recordId =
    collection === "progress" ? row.recordId.replace(/^lesson:/, "") : row.recordId;

  return { collection, recordId, value, updatedAt };
}
