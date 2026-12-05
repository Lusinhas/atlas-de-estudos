import { vaultIdentifierSchema } from "@atlas/core";
import { fields } from "../database";
import { rewriteCopiesKey } from "../migration";
import type { Collection } from "./collection";

export const deletedKey = "local-notebooks";
type Reader = Pick<Collection["meta"], "get">;

export async function deletedCopies(meta: Reader) {
  const saved = (await meta.get(deletedKey))?.value;

  return Object.entries(fields(saved)).filter(
    (entry): entry is [string, string] =>
      vaultIdentifierSchema.safeParse(entry[0]).success &&
      typeof entry[1] === "string" &&
      Number.isFinite(Date.parse(entry[1])),
  );
}

export async function storedCopies(
  meta: Reader,
): Promise<Array<[string, string | null]>> {
  const [deleted, rewritten] = await Promise.all([
    deletedCopies(meta),
    meta.get(rewriteCopiesKey),
  ]);
  const copies = new Map<string, string | null>(deleted);

  for (const [owner, marked] of Object.entries(fields(rewritten?.value))) {
    if (marked === true && vaultIdentifierSchema.safeParse(owner).success) {
      if (!copies.has(owner)) {
        copies.set(owner, null);
      }
    }
  }

  return [...copies];
}
