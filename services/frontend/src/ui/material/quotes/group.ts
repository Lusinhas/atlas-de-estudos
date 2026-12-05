import type { ContentBlock } from "@atlas/core";
import { continuedSources } from "./continuations";
import { citedParagraphs } from "./support";

type Quote = Extract<ContentBlock, { type: "quote" }>;
type Source = Extract<ContentBlock, { type: "source" }>;

export type Excerpt = {
  type: "excerpt";
  quotes: Quote[];
  sources: Source[];
};

export function withExcerpts(blocks: ContentBlock[], support = false) {
  const groups: Array<ContentBlock | Excerpt> = [];
  let current: Excerpt | undefined;

  const repaired = continuedSources(blocks);

  for (const block of support ? citedParagraphs(repaired) : repaired) {
    if (block.type === "quote") {
      const recent = current?.quotes.at(-1);

      if (!current || current.sources.length || recent?.attribution || recent?.source) {
        current = { type: "excerpt", quotes: [], sources: [] };
        groups.push(current);
      }

      current.quotes.push(block);
    } else if (block.type === "source" && current) {
      current.sources.push(block);
    } else {
      current = undefined;
      groups.push(block);
    }
  }

  return groups;
}
