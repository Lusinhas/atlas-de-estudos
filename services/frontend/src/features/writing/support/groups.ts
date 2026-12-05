import type { ContentBlock } from "@atlas/core";
import { continuedSources } from "@/ui/material/quotes/continuations";

import { attachCredit } from "../citations/captions";
import { category, numberedPassage } from "./boundaries";

type Kind = ReturnType<typeof category> | "mixed";
type Source = Extract<ContentBlock, { type: "source" }>;

interface Group {
  start: number;
  kind: Kind;
  blocks: ContentBlock[];
  sources: Source[];
  notes: ContentBlock[];
}

export function readingGroups(blocks: ContentBlock[], offset = 0) {
  const groups: Group[] = [];

  for (const [index, block] of continuedSources(blocks).entries()) {
    const last = groups.at(-1);

    if (last && attachCredit(last, block)) {
      continue;
    }

    const kind = category(block);

    if (last && continues(last, block, kind)) {
      last.blocks.push(block);
      last.kind = last.kind === kind ? kind : "mixed";
    } else {
      groups.push({
        start: offset + index,
        kind,
        blocks: [block],
        sources: [],
        notes: [],
      });
    }
  }

  return groups;
}

function continues(group: Group, next: ContentBlock, kind: Kind) {
  if (group.sources.length || numberedPassage(next)) {
    return false;
  }

  if (kind === "plain" || group.kind === "plain" || kind === "heading") {
    return group.kind === kind;
  }

  const last = group.blocks.at(-1);

  return !(last?.type === "quote" && (last.source || last.attribution));
}

export function hasSurface(group: Group, named: boolean) {
  if (
    group.kind === "plain" ||
    (group.kind === "quote" && !group.notes.length && !named)
  ) {
    return false;
  }

  if (group.sources.length) {
    return true;
  }

  return named && group.start === 0;
}
