import type { ContentBlock } from "@atlas/core";

export const marker = (n: number, body = ""): ContentBlock => ({
  type: "paragraph",
  role: "body",
  text: `[b]${n}.[/b]${body && ` ${body}`}`,
});

export const prompt: ContentBlock = {
  type: "subitems",
  items: ["a", "b"].map((label) => ({
    label,
    blocks: [{ type: "paragraph", role: "body", text: "Elabore sua resposta." }],
  })),
};
