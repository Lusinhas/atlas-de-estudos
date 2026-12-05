import type { ContentBlock } from "@atlas/core";
import { type Chapter, passages } from "../structure";
import type { Mark } from "./marks";

export function append(target: Chapter, chapter: Chapter) {
  if (target.style === "exercise") {
    target.solutionFrom ??=
      passages(target).find((part) => part.solution)?.offset ?? target.blocks.length;
    target.blocks = [...target.blocks, ...chapter.blocks];
  } else {
    const blocks = [...target.blocks];
    const steps = blocks.findIndex(
      (block) =>
        (block.type === "list" && block.ordered) ||
        (block.type === "callout" && block.tone === "success"),
    );
    const material = chapter.blocks.filter((block) => !copied(block, blocks));
    blocks.splice(steps < 0 ? blocks.length : steps, 0, ...material);
    target.blocks = blocks;
  }

  target.aliases = [...(target.aliases ?? []), chapter.id, ...(chapter.aliases ?? [])];
}

function copied(block: ContentBlock, blocks: ContentBlock[]) {
  if (block.type === "figure") {
    const key = block.asset.key ?? block.asset.assetId;

    return (
      key &&
      blocks.some(
        (other) =>
          other.type === "figure" && (other.asset.key ?? other.asset.assetId) === key,
      )
    );
  }

  return (
    block.type === "paragraph" &&
    block.role === "note" &&
    blocks.some((other) => other.type === "paragraph" && other.text === block.text)
  );
}

export function destination(mark: Mark): Chapter {
  return {
    kind: "chapter",
    id: mark.id,
    level: 2,
    title: mark.title,
    style: mark.kind,
    appendTo: mark.appendTo,
    answerKey: mark.kind === "exercise" ? mark.id : undefined,
    blocks: [],
  };
}
