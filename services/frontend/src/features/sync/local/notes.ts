import type { Fields } from "~/features/sync/database";
import { findEntry, update } from "~/features/sync/records";
import { conflict, copyTitle, noteText } from "./conflict";

async function sheet(collection: string, kind: string, id: string, url?: string) {
  const ids = [`${kind}:${id}`, id];
  const anchor =
    url ||
    (kind === "lesson" && id.includes("--")
      ? `/aulas/${id.replace("--", "/")}`
      : undefined);

  return (
    (await findEntry(collection, ids, `${kind}Id`, id)) ??
    (anchor ? await findEntry(collection, [], "href", anchor) : undefined)
  );
}

export async function getNote(kind: string, id: string) {
  const row = await sheet("note", kind, id);

  return noteText(row?.value ?? {});
}

export async function saveNote(
  kind: string,
  id: string,
  text: string,
  title = "",
  url = "",
  base?: string,
) {
  const row = await sheet("note", kind, id, url);
  const recordId = row?.recordId ?? `${kind}:${id}`;
  const keep = conflict(text, base, noteText, (prior) => ({
    ...prior,
    anchorLabel: copyTitle(prior.anchorLabel),
  }));

  await update(
    "note",
    recordId,
    (prior) => ({
      ...prior,
      id: recordId,
      [`${kind}Id`]: id,
      anchorLabel: title || prior.anchorLabel,
      body: text,
      href: url || prior.href,
      updatedAt: new Date().toISOString(),
      createdAt: prior.createdAt ?? new Date().toISOString(),
    }),
    { keep },
  );
}

export async function isComplete(kind: string, id: string) {
  const row = await sheet("progress", kind, id);
  return !!row && row.value.completed !== false;
}

export async function setComplete(
  kind: string,
  id: string,
  complete: boolean,
  title = "",
  url = "",
  fields: Fields = {},
) {
  const row = await sheet("progress", kind, id);
  await update("progress", row?.recordId ?? `${kind}:${id}`, (prior) =>
    complete
      ? {
          ...prior,
          ...fields,
          [`${kind}Id`]: id,
          completed: true,
          completedAt: new Date().toISOString(),
          title: title || prior.title,
          href: url || prior.href,
        }
      : null,
  );
}
