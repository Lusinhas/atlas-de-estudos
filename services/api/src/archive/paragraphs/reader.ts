import { digest, isRow, type Row } from "../../runtime";
import { type Rules, rulesForSource } from "./catalog";
import { splitText } from "./text";

export class ParagraphReading {
  private readonly lengths: Set<number>;

  constructor(private readonly rules: Rules) {
    this.lengths = new Set(Object.values(rules).flatMap((rule) => rule.slice(0, 1)));
  }

  static forSource(source: unknown) {
    const rules = rulesForSource(source);

    return rules && new ParagraphReading(rules);
  }

  async document(row: Row) {
    const result = { ...row };

    for (const field of ["context", "statement", "content"]) {
      if (Array.isArray(row[field])) {
        result[field] = await this.sequence(row[field], 500);
      }
    }

    return result;
  }

  private async sequence(blocks: unknown[], limit: number) {
    const parts = await Promise.all(blocks.map((block) => this.block(block)));
    const length = parts.reduce((total, part) => total + part.length, 0);

    return length <= limit ? parts.flat() : blocks;
  }

  private async block(block: unknown): Promise<unknown[]> {
    if (!isRow(block)) {
      return [block];
    }

    if (block.type === "subitems" && Array.isArray(block.items)) {
      const items = await Promise.all(
        block.items.map((item: unknown) => this.item(item)),
      );

      return [{ ...block, items }];
    }

    if (
      (block.type === "paragraph" || block.type === "quote") &&
      typeof block.text === "string" &&
      this.lengths.has(block.text.length)
    ) {
      const rule = this.rules[await digest(block.text)];

      if (rule) {
        return splitText(block, block.text, rule.slice(1));
      }
    }

    return [block];
  }

  private async item(item: unknown) {
    if (!isRow(item) || !Array.isArray(item.blocks)) {
      return item;
    }

    return { ...item, blocks: await this.sequence(item.blocks, 40) };
  }
}
