import { findEntry, update } from "~/features/sync/records";
import { conflict, copyTitle, draftText } from "./conflict";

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
