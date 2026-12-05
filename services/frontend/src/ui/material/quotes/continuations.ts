import { type ContentBlock, joinSourceContinuation } from "@atlas/core";
import { direction } from "../assessment/directions";

export function continuedSources(blocks: ContentBlock[]) {
  let joined: ContentBlock[] | undefined;

  for (const [index, current] of blocks.entries()) {
    const previous = joined?.at(-1) ?? blocks[index - 1];
    const source = joinSourceContinuation(previous, current);

    if (source) {
      joined ??= blocks.slice(0, index);
      joined[joined.length - 1] = source;
    } else {
      joined?.push(current);
    }
  }

  return joined ?? blocks;
}

const repeat =
  /\(\s*(?:\[i\])?(?:idem|ibidem)(?:\[\/i\])?,\s*pp?\.\s*\d+(?:\s*(?:[-–,]|e|a)\s*\d+)*\.?\s*\)\.?$/iu;
const request =
  /^(?:explique|responda|justifique|transcreva|comente|identifique|indique|qual|quais)\b/iu;

export function* repeatedCredits(blocks: ContentBlock[]): Generator<ContentBlock> {
  let credited = false;

  for (const [index, block] of blocks.entries()) {
    if (credited && block.type === "paragraph" && block.role === "body") {
      const text = block.text.trimEnd();
      const match = repeat.exec(text);
      const next = blocks[index + 1];

      if (match && !direction(text) && !request.test(text)) {
        const passage = text.slice(0, match.index).trimEnd();

        if (passage) {
          yield { ...block, text: passage };
        }

        yield { type: "source", text: match[0] };
        continue;
      }

      if (
        next?.type === "paragraph" &&
        next.role === "body" &&
        !direction(text) &&
        !request.test(text)
      ) {
        const after = repeat.exec(next.text.trim());

        if (after?.index === 0) {
          yield block;
          continue;
        }
      }
    }

    yield block;
    credited =
      block.type === "source" ||
      (block.type === "quote" && Boolean(block.source || block.attribution));
  }
}
