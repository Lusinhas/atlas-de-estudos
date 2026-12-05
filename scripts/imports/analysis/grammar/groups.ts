import type { Token } from "../../../spacing/rust/index.ts";
import { isRaw } from "./syntax.ts";

export type Mode = "module" | "code" | "tokens" | "opaque" | "macro";

export function groupMode(
  tokens: Token[],
  index: number,
  mode: Mode,
): Mode | undefined {
  const previous = tokens[index - 1]?.value;
  const before = tokens[index - 2]?.value;
  const { value, close } = tokens[index];

  if (mode === "macro") {
    return tokens[(close ?? index) + 1]?.value === "=" ? undefined : "code";
  }
  if (before === "!" && tokens[index - 3]?.value === "macro_rules") {
    return "macro";
  }
  if (
    mode !== "opaque" &&
    value === "{" &&
    (before === "mod" ||
      (isRaw(tokens, index - 1) && tokens[index - 4]?.value === "mod"))
  ) {
    return "module";
  }
  if (
    mode === "opaque" ||
    previous === "#" ||
    (previous === "!" && before === "#") ||
    (value === "(" && previous === "pub")
  ) {
    return "opaque";
  }
  if (previous === "!" || (mode === "tokens" && value !== "{")) {
    return "tokens";
  }
  return "code";
}

export function importEnd(tokens: Token[], start: number, end: number) {
  for (let cursor = start + 1; cursor < end; cursor++) {
    if (tokens[cursor].value === ";") {
      return cursor;
    }
    cursor = tokens[cursor].close ?? cursor;
  }
  return start;
}

export function isImport(tokens: Token[], index: number, mode: Mode) {
  return (
    mode !== "tokens" &&
    mode !== "opaque" &&
    tokens[index - 1]?.value !== "$" &&
    !isRaw(tokens, index)
  );
}
