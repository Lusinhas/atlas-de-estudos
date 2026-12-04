import type { Row } from "../../runtime";
import { activeStyles } from "./styles";

export function splitText(block: Row, text: string, cuts: number[]) {
  const { attribution, source, ...continuation } = block;
  const paragraphs: Row[] = [];
  let start = 0;
  let prefix = "";

  for (const end of cuts) {
    if (end <= start || end >= text.length || !/\s/u.test(text.charAt(end - 1))) {
      return [block];
    }

    const body = text.slice(start, end).trimEnd();
    const styles = activeStyles(text, end);

    if (!body || !styles) {
      return [block];
    }

    const suffix = styles
      .toReversed()
      .map((tag) => `[/${tag}]`)
      .join("");

    paragraphs.push({ ...continuation, text: prefix + body + suffix });
    prefix = styles.map((tag) => `[${tag}]`).join("");
    start = end;
  }

  return [...paragraphs, { ...block, text: prefix + text.slice(start) }];
}
