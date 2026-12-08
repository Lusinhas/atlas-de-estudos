import type { Fields } from "~/features/notebook/database";
import { findEntry, update } from "~/features/notebook/records";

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

async function draft(id: string, url?: string) {
  const canonical = await findEntry(
    "essay",
    [id, `essay:${id}`],
    "href",
    url || `/redacoes/${encodeURIComponent(id)}`,
  );

  return canonical ?? (await findEntry("draft", [id, `essay:${id}`], "essayId", id));
}

export async function getDraft(id: string, url?: string) {
  const row = await draft(id, url);

  return draftText(row?.value ?? {});
}

export async function saveDraft(
  id: string,
  text: string,
  title = "",
  url = "",
  base?: string,
) {
  const row = await draft(id, url);
  const keep = conflict(text, base, draftText, ({ body, writing, ...prior }) => ({
    ...prior,
    essayId: undefined,
    text: String(prior.text ?? body ?? writing ?? ""),
    title: copyTitle(prior.title),
  }));

  await update(
    row?.collection ?? "essay",
    row?.recordId ?? id,
    ({ body, writing, ...prior }) => ({
      ...prior,
      essayId: id,
      slug: prior.slug ?? id,
      title: title || prior.title,
      href: url || prior.href,
      text,
      updatedAt: new Date().toISOString(),
    }),
    { keep },
  );
}

function conflict(
  text: string,
  base: string | undefined,
  current: (value: Fields) => string,
  copy: (value: Fields) => Fields,
) {
  if (base === undefined) {
    return undefined;
  }

  return (prior: Fields) => {
    const stored = current(prior);

    return stored !== base && stored !== text && stored.trim() ? copy(prior) : null;
  };
}

function noteText(value: Fields) {
  return String(value.body ?? value.text ?? "");
}

function draftText(value: Fields) {
  return String(value.text ?? value.body ?? value.writing ?? "");
}

function copyTitle(title: unknown) {
  return `${String(title || "Rascunho")} (outro aparelho)`;
}
