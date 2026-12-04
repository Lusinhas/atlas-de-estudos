import { type NotebookEntry, removeEntry, writeEntry } from "@atlas/notebook";

import { canonicalReading } from "../navigation/reading";
import { useNotebook } from "./hooks";

export { removeEntry, writeEntry };

export function object(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

export function words(value: unknown) {
  return typeof value === "string" ? value : "";
}

export function useRecord(collection: Parameters<typeof removeEntry>[0], id: string) {
  const entries = useNotebook();

  return entries.find(
    (entry) => entry.collection === collection && entry.recordId === id,
  );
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
  previous?: NotebookEntry,
  revision?: string,
) {
  if (!text.trim()) {
    if (previous || revision !== undefined) {
      await removeEntry(collection, id, revision);
    }

    return;
  }

  const updatedAt = new Date().toISOString();
  const createdAt = object(previous?.value).createdAt ?? updatedAt;
  const value =
    collection === "essay"
      ? { slug: id, title, text, href, updatedAt }
      : { id, anchorLabel: title, body: text, href, createdAt, updatedAt };

  await writeEntry({ collection, recordId: id, value }, revision);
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
