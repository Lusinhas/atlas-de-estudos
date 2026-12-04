import { documentBlocks, isDocumentArray, readJson } from "./document";
import { classify, type Line } from "./syntax";

export function markdownToBlocks(source: string) {
  const blocks = isDocumentArray(source)
    ? readJson(source)
    : new MarkdownReader(source).read();

  return documentBlocks(blocks);
}

class MarkdownReader {
  private readonly lines: string[];
  private cursor = 0;

  constructor(source: string) {
    this.lines = source.split(/\r\n?|\n/);
  }

  read() {
    const blocks: unknown[] = [];

    while (this.cursor < this.lines.length) {
      const line = classify(this.lines[this.cursor++]);

      if (line.kind !== "blank") {
        const block = this.block(line);

        blocks.push(block);
      }
    }

    return blocks;
  }

  private block(line: Line) {
    switch (line.kind) {
      case "formula":
        return { type: "formula", tex: this.enclosed("$$") };
      case "structured":
        return readJson(this.enclosed("```"));
      case "heading":
        return { type: "heading", level: line.level, text: line.text };
      case "divider":
        return { type: "divider" };
      case "quote":
        return { type: "quote", text: this.group(line).join("\n") };
      case "ordered":
      case "unordered":
        return {
          type: "list",
          ordered: line.kind === "ordered",
          items: this.group(line),
        };
      default:
        return { type: "paragraph", text: this.group(line).join("\n") };
    }
  }

  private enclosed(marker: string) {
    const start = this.cursor;
    const end = this.lines.indexOf(marker, start);

    if (end === -1) {
      throw new SyntaxError(`Feche o bloco da linha ${start} com ${marker}.`);
    }

    this.cursor = end + 1;

    return this.lines.slice(start, end).join("\n");
  }

  private group(first: Line) {
    const parts = [first.text];

    while (this.cursor < this.lines.length) {
      const next = classify(this.lines[this.cursor]);

      if (next.kind !== first.kind) {
        break;
      }

      parts.push(next.text);
      this.cursor++;
    }

    return parts;
  }
}
