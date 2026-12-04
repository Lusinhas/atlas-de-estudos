import type { ContentBlock } from "@atlas/core";
import { sections } from "../graphics";
import type { Extracted, Line } from "../model";

export function wording(item: Extracted, statement: ContentBlock[]) {
  const issues: string[] = [];

  if (!statement.length) {
    issues.push("Enunciado vazio.");
  }

  if (sections(item).some((s) => s.lines.some((l) => /[\uFFFD\p{Co}]/u.test(l.text)))) {
    issues.push("Há símbolos sem correspondência Unicode; conferir no PDF.");
  }

  return issues;
}

export function locations(lines: Line[]) {
  return lines.map(({ page, column, box, text, rich, block }) => ({
    page,
    column,
    box,
    text,
    rich,
    block,
  }));
}

export function sameAnswer(first: string, second: string) {
  const normalize = (value: string) =>
    value
      .trim()
      .toUpperCase()
      .split(/\s*\/\s*/u)
      .sort()
      .join("/");

  return normalize(first) === normalize(second);
}
