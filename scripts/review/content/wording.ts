import type { ContentBlock } from "@atlas/core";

export function wording(blocks: ContentBlock[]): string[] {
  return blocks.flatMap(words).map((value) =>
    value
      .normalize("NFC")
      .replace(/\u00ad/gu, "")
      .replace(/\s+/gu, " ")
      .trim(),
  );
}

function words(b: ContentBlock): string[] {
  switch (b.type) {
    case "figure":
      return ["[figura]", b.label ?? ""];
    case "formula":
      return [b.tex, b.label ?? ""];
    case "list":
      return b.items;
    case "table":
      return [b.caption ?? "", ...b.headers, ...b.rows.flat()];
    case "subitems":
      return b.items.flatMap((p) => [p.label, ...wording(p.blocks)]);
    case "divider":
      return [];
    case "quote":
      return [b.text, b.attribution ?? "", b.source ?? ""];
    case "source":
      return [b.text ?? "", b.url ?? "", b.provider ?? ""];
    case "callout":
      return [b.title ?? "", b.text];
    default:
      return [b.text];
  }
}

export function layout(blocks: ContentBlock[]): string {
  return JSON.stringify(
    blocks.map((b): unknown => {
      switch (b.type) {
        case "subitems":
          return [b.type, b.items.map((part) => [part.label, layout(part.blocks)])];
        case "table":
          return [b.type, b.headers.map(breaks), b.rows.map((r) => r.map(breaks))];
        case "list":
          return [b.type, b.ordered, b.items.map(breaks)];
        case "heading":
          return [b.type, b.level];
        case "figure":
          return [b.type, b.layout];
        case "paragraph":
          return [b.type, b.role, breaks(b.text)];
        case "quote":
          return [b.type, breaks(b.text)];
        default:
          return b.type;
      }
    }),
  );
}

function breaks(text: string) {
  return text
    .trim()
    .split(/\r?\n/u)
    .map((line) => line.trim().replace(/\s+/gu, " ").length);
}
