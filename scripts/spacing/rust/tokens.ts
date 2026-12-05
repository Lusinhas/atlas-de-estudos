import { tokenEnd } from "./span.ts";

export type Token = { value: string; start: number; end: number; close?: number };

const delimiters = new Map([
  ["(", ")"],
  ["[", "]"],
  ["{", "}"],
]);

export function lex(source: string): Token[] {
  const tokens: Token[] = [];
  const groups: number[] = [];
  let cursor = 0;

  while (cursor < source.length) {
    const ch = source[cursor];
    if (/\s/u.test(ch)) {
      cursor++;
      continue;
    }

    const end = tokenEnd(source, cursor);
    const value = source.slice(cursor, end);
    const token = { value, start: cursor, end };
    const opener = groups.at(-1);

    if (delimiters.has(value)) {
      groups.push(tokens.length);
    } else if (opener !== undefined && delimiters.get(tokens[opener].value) === value) {
      tokens[opener].close = tokens.length;
      groups.pop();
    }

    tokens.push(token);
    cursor = end;
  }

  return tokens;
}
