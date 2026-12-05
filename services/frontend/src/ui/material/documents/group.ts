import type { ContentBlock } from "@atlas/core";
import type { readingBlocks } from "../assessment/sequence";
import { byline, credited, instruction, stop } from "./boundaries";

export type ReadingNode = ReturnType<typeof readingBlocks>[number];
type Heading = Extract<ContentBlock, { type: "heading" }>;
export interface Document {
  type: "document";
  title?: Heading;
  body: ReadingNode[];
}

export function documents(blocks: ReadingNode[], context: boolean) {
  const output: Array<ReadingNode | Document> = [];

  for (let i = 0; i < blocks.length; i++) {
    const first = blocks[i];

    if (!first) {
      continue;
    }

    const document =
      first.type === "heading" && !instruction(first.text)
        ? titled(first, blocks, i + 1, context)
        : undefined;

    if (document) {
      output.push(document);
      i += document.body.length;
    } else {
      output.push(first);
    }
  }

  return output;
}

function titled(
  title: Heading,
  blocks: ReadingNode[],
  start: number,
  context: boolean,
): Document | undefined {
  const body: ReadingNode[] = [];
  let subheadings = blocks[start]?.type === "heading";
  let content = false;

  for (let i = start; i < blocks.length; i++) {
    const part = blocks[i];

    if (
      !part ||
      stop(part) ||
      (part.type === "heading" && content && !subheadings && part.level <= title.level)
    ) {
      break;
    }

    if (part.type === "source" && !content) {
      const following = blocks[i + 1];

      if (!following || stop(following) || !byline(part)) {
        break;
      }

      subheadings ||= following.type === "heading";
      body.push(part);
      continue;
    }

    body.push(part);
    content ||= part.type !== "heading";

    if (credited(part)) {
      for (let next = blocks[i + 1]; next?.type === "source"; next = blocks[i + 1]) {
        body.push(next);
        i++;
      }

      break;
    }
  }

  if (content && (context || body.some(credited))) {
    return { type: "document", title, body };
  }
}
