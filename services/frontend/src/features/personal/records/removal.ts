import { EntryConflict, readRevision } from "@atlas/notebook";
import { removeEntry } from "@/application/data/notebook";
import { removeWithMotion } from "@/ui/feedback/exit";
import type { Entry } from "../notebook/entries";

export async function erase(
  entry: Entry,
  button: HTMLButtonElement,
  expected: string | undefined,
) {
  const article = button.closest("article");
  const section = article?.closest("section");
  const sibling = article?.nextElementSibling ?? article?.previousElementSibling;

  if (!expected) {
    throw new EntryConflict(await readRevision(entry.collection, entry.recordId));
  }

  await removeWithMotion(article ?? null, () =>
    removeEntry(entry.collection, entry.recordId, expected),
  );

  requestAnimationFrame(() => {
    if (button.isConnected || document.activeElement !== document.body) {
      return;
    }

    const next = sibling?.querySelector<HTMLElement>(".recordRemove");
    const fallback = section?.querySelector<HTMLElement>(".notebookFirst a, select");
    (next?.isConnected ? next : fallback)?.focus({ preventScroll: true });
  });
}
