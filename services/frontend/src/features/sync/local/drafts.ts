import type { Entry } from "~/features/sync/database";
import { findEntry, listCollections, update } from "~/features/sync/records";
import { conflict, copyPrefix, copyTitle, draftText } from "./conflict";

export interface DraftCopy {
  id: string;
  text: string;
  at: string;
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

export async function draftCopies(id: string, url?: string): Promise<DraftCopy[]> {
  const row = await draft(id, url);

  if (!row) {
    return [];
  }

  const prefix = copyPrefix(row.recordId);
  const [rows] = await listCollections(row.collection);

  return rows
    .filter((entry) => entry.recordId.startsWith(prefix))
    .map(describeCopy)
    .toSorted((a, b) => b.at.localeCompare(a.at));
}

export async function draftCopy(id: string, copyId: string, url?: string) {
  const copies = await draftCopies(id, url);

  return copies.find((copy) => copy.id === copyId) ?? null;
}

function describeCopy(entry: Entry): DraftCopy {
  return {
    id: entry.recordId,
    text: draftText(entry.value),
    at: entry.updatedAt,
  };
}
