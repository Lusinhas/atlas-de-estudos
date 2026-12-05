import {
  EntryConflict,
  type NotebookEntry,
  readRevision,
  removeEntry,
  removeEntryRevision,
  writeEntry,
  writeEntryRevision,
} from "@atlas/notebook";

import { canonicalReading } from "../navigation/reading";

export { removeEntry, writeEntry };

export function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function words(value: unknown) {
  return typeof value === "string" ? value : "";
}

interface Writing {
  collection: "note" | "essay";
  id: string;
  href: string;
  title: string;
}

export async function saveText(
  { collection, id, href, title }: Writing,
  text: string,
  previous: NotebookEntry | undefined,
  revision: string,
) {
  if (!text.trim()) {
    return removeEntryRevision(collection, id, revision);
  }

  const updatedAt = new Date().toISOString();
  const createdAt = object(previous?.value).createdAt ?? updatedAt;
  const value =
    collection === "essay"
      ? { slug: id, title, text, href, updatedAt }
      : { id, anchorLabel: title, body: text, href, createdAt, updatedAt };

  return writeEntryRevision({ collection, recordId: id, value }, revision);
}

export async function saveNote(
  props: Writing,
  text: string,
  owner: string | null,
  base?: string,
) {
  const revision = await readRevision(props.collection, props.id);

  if (
    owner !== revision.owner ||
    (base !== revision.token && (base || revision.entry))
  ) {
    throw new EntryConflict(revision);
  }

  if (revision.entry || text.trim()) {
    await saveText(props, text, revision.entry, revision.token);
  }
}

export function entryText(value: unknown) {
  const fields = object(value);

  return words(fields.text ?? fields.body);
}

export function localHref(value: unknown) {
  if (typeof value !== "string" || !value.startsWith("/") || value.startsWith("//")) {
    return undefined;
  }

  const origin = "https://atlas.internal";
  let parsed: URL;

  try {
    parsed = new URL(value, origin);
  } catch {
    return undefined;
  }

  return parsed.origin === origin && !value.includes("\\")
    ? canonicalReading(parsed.pathname) + parsed.search + parsed.hash
    : undefined;
}
