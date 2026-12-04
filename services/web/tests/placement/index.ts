import type {
  BlockActivity,
  ContentBlock,
  HeadingBlock,
  ParagraphBlock,
} from "@atlas/core";
import { lessonViews, outline } from "../../src/pages/learn/reader";
import { readingViews } from "../../src/pages/learn/study";

export function views(blocks: ContentBlock[]) {
  return readingViews(lessonViews(outline(blocks)));
}

export function head(text: string, id: string, level: 2 | 3 = 2): HeadingBlock {
  return { type: "heading", text, level, id };
}

export function body(text: string, activity?: BlockActivity): ParagraphBlock {
  return { type: "paragraph", role: "body", text, activity };
}
