import type { ContentBlock } from "@atlas/core";
import { introducesExcerpt } from "../assessment/directions";
import { repeatedCredits } from "./continuations";

export function* citedParagraphs(blocks: ContentBlock[]) {
  const pending: Extract<ContentBlock, { type: "paragraph" }>[] = [];

  for (const block of repeatedCredits(blocks)) {
    if (block.type === "paragraph" && block.role === "body") {
      pending.push(block);
      continue;
    }

    const first = pending[0];
    const hasLead = pending.length > 1 && first && introducesExcerpt(first.text);

    for (const paragraph of pending) {
      yield block.type === "source" && !(hasLead && paragraph === first)
        ? { type: "quote" as const, text: paragraph.text }
        : paragraph;
    }

    pending.length = 0;
    yield block;
  }

  yield* pending;
}
