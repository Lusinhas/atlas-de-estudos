type LineKind =
  | "body"
  | "blank"
  | "heading"
  | "quote"
  | "ordered"
  | "unordered"
  | "formula"
  | "divider"
  | "structured";

export type Line = { kind: LineKind; text: string; level?: number };

const markers = new Map<string, LineKind>([
  ["```atlas", "structured"],
  ["$$", "formula"],
  ["---", "divider"],
]);

export function classify(text = ""): Line {
  if (!text.trim()) {
    return { kind: "blank", text };
  }

  const kind = markers.get(text);

  if (kind) {
    return { kind, text };
  }

  const heading = /^#{2,4} /.exec(text);

  if (heading) {
    const offset = heading[0].length;

    return { kind: "heading", text: text.slice(offset), level: offset - 1 };
  }

  return listOrQuote(text);
}

function listOrQuote(text: string): Line {
  const item = /^(?:([-*+])|\d+[.)]) /.exec(text);

  if (item) {
    const kind = item[1] ? "unordered" : "ordered";

    return { kind, text: text.slice(item[0].length) };
  }

  if (text === ">" || text.startsWith("> ")) {
    return { kind: "quote", text: text.slice(2) };
  }

  return { kind: "body", text };
}
