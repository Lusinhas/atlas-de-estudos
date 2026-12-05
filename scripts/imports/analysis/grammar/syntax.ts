import { lex, type Token } from "../../../spacing/rust/index.ts";

export function rustTokens(source: string) {
  const tokens: Token[] = [];
  const indexes = new Map<number, number>();

  for (const [index, token] of lex(source).entries()) {
    if (token.value.startsWith("//") || token.value.startsWith("/*")) {
      continue;
    }

    indexes.set(index, tokens.length);
    tokens.push(token);
  }

  return tokens.map((token) => ({
    ...token,
    close: token.close === undefined ? undefined : indexes.get(token.close),
  }));
}

export function pathSeparator(tokens: Token[], index: number) {
  const left = tokens[index];
  const right = tokens[index + 1];

  return left?.value === ":" && right?.value === ":" && left.end === right.start;
}

export function externalRoot(tokens: Token[], index: number, crates: Set<string>) {
  const name = tokens[index].value;

  if (!crates.has(name) || !pathSeparator(tokens, index + 1)) {
    return false;
  }

  const root = isRaw(tokens, index) ? index - 2 : index;
  const before = tokens[root - 1]?.value;

  if (
    before === "$" ||
    before === "'" ||
    (before === "." && tokens[root - 2]?.value !== ".")
  ) {
    return false;
  }
  if (!pathSeparator(tokens, root - 2)) {
    return true;
  }

  const previous = tokens[root - 3]?.value ?? "";
  return !pathSegment(previous);
}

export function isRaw(tokens: Token[], index: number) {
  return (
    tokens[index - 2]?.value === "r" &&
    tokens[index - 1]?.value === "#" &&
    tokens[index - 2].end === tokens[index - 1].start &&
    tokens[index - 1].end === tokens[index].start
  );
}

const pathContext = new Set([
  "as",
  "break",
  "else",
  "for",
  "if",
  "in",
  "match",
  "move",
  "return",
  "while",
  "yield",
]);

function pathSegment(word: string) {
  return word === ">" || (/^[\p{ID_Start}_]/u.test(word) && !pathContext.has(word));
}
