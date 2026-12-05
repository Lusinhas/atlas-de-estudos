import type { Spacing } from "../source/index.ts";
import type { Token } from "./tokens.ts";

const terminators = new Set(["=", ":", ";", "{", "!"]);

export function prefix(
  tokens: Token[],
  edit: Spacing,
  start: number,
  previous: number,
) {
  let cursor = start;
  let earliest = tokens[start].start;
  let attributeEnd: number | undefined;

  while (tokens[cursor]) {
    const token = tokens[cursor];
    if (token.value.startsWith("//") || token.value.startsWith("/*")) {
      if (!edit.source.slice(previous, token.start).includes("\n")) {
        earliest = tokens[cursor + 1]?.start ?? token.end;
      }
      attributeEnd = undefined;
      cursor++;
      continue;
    }

    const group = tokens[cursor + 1];
    if (token.value === "#" && group?.value === "[" && group.close !== undefined) {
      if (attributeEnd !== undefined) {
        edit.attach(attributeEnd, token.start);
      }
      attributeEnd = tokens[group.close].end;
      cursor = group.close + 1;
      continue;
    }
    if (attributeEnd !== undefined) {
      edit.attach(attributeEnd, token.start);
    }
    break;
  }

  return { cursor, start: earliest };
}

export function itemKind(tokens: Token[], start: number): string {
  let cursor = start;
  if (tokens[cursor].value === "pub") {
    cursor++;
    if (tokens[cursor]?.value === "(") {
      cursor = (tokens[cursor].close ?? cursor) + 1;
    }
  }

  const word = tokens[cursor]?.value ?? "";
  const kind = word === "unsafe" ? (tokens[cursor + 1]?.value ?? word) : word;
  for (const token of tokens.slice(cursor, cursor + 6)) {
    if (terminators.has(token.value) || token.value === "use") {
      break;
    }
    if (token.value === "fn") {
      return "fn";
    }
  }

  return kind;
}
