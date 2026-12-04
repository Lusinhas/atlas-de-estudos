import type { ParagraphBlock } from "@atlas/core";

export function question(text: string): ParagraphBlock {
  return { type: "paragraph", role: "question", text };
}
