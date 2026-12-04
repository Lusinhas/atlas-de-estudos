import type { ContentBlock } from "@atlas/core";

export function paragraph(text: string): ContentBlock {
  return { type: "paragraph", role: "body", text };
}

export function source(text: string): Extract<ContentBlock, { type: "source" }> {
  return { type: "source", text };
}
