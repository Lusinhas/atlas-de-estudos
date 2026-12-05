import { type ContentBlock, plainTextFromMarkup } from "@atlas/core";
import { sourceNote } from "../support/boundaries";

interface CreditGroup {
  kind: string;
  blocks: ContentBlock[];
  sources: Extract<ContentBlock, { type: "source" }>[];
  notes: ContentBlock[];
}

export function attachCredit(group: CreditGroup, block: ContentBlock) {
  if (
    block.type === "paragraph" &&
    group.blocks.at(-1)?.type === "figure" &&
    !group.sources.length &&
    /^(?:foto(?:grafia)?|crédito(?:s)?|legenda)\s*:/iu.test(
      plainTextFromMarkup(block.text).trim(),
    )
  ) {
    group.sources.push({
      type: "source",
      text: block.text.trim().replace(/^\[i\]([\s\S]+)\[\/i\]$/iu, "$1"),
    });

    return true;
  }

  if (block.type === "source" && group.kind !== "plain" && !group.notes.length) {
    group.sources.push(block);

    return true;
  }

  if (group.sources.length && sourceNote(block)) {
    const last = group.sources.at(-1);
    const mark =
      block.type === "paragraph" &&
      /^\(?adaptad[oa]\)?\.?$/iu.test(plainTextFromMarkup(block.text).trim());

    if (last?.text && mark && !group.notes.length) {
      if (!/\badaptad[oa]\b/iu.test(plainTextFromMarkup(last.text))) {
        group.sources[group.sources.length - 1] = {
          ...last,
          text: `Adaptado de ${last.text}`,
        };
      }
    } else {
      group.notes.push(block);
    }

    return true;
  }

  return false;
}
