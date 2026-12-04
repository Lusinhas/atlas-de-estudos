import type { ContentBlock } from "@atlas/core";

export function heading(text: string, id?: string): ContentBlock {
  return { type: "heading", level: 3, text, id };
}

export const graphic: ContentBlock = {
  type: "figure",
  layout: "full",
  asset: { key: "media/grafico", alt: "Distribuição por estado" },
};
