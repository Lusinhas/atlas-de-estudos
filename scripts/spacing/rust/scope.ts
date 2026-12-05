import { type Declaration, Spacing } from "../source/index.ts";
import { itemKind, prefix } from "./declaration.ts";
import { lex, type Token } from "./tokens.ts";

const containers = new Set(["extern", "impl", "mod", "trait"]);
const initializers = new Set(["const", "static", "type", "use"]);

export function rustSpacing(source: string): Spacing {
  const edit = new Spacing(source);
  const tokens = lex(source);

  scope(tokens, edit, 0, tokens.length);

  return edit;
}

function scope(tokens: Token[], edit: Spacing, start: number, limit: number) {
  const declarations: Declaration[] = [];
  let cursor = start;

  while (cursor < limit) {
    const inner = innerAttribute(tokens, cursor);
    if (inner !== undefined) {
      cursor = inner + 1;
      continue;
    }

    const previous = declarations.at(-1)?.end ?? 0;
    const prefixItem = prefix(tokens, edit, cursor, previous);
    cursor = prefixItem.cursor;
    if (cursor >= limit) {
      break;
    }

    const kind = itemKind(tokens, cursor);
    const end = itemEnd(tokens, edit, cursor, limit, kind);
    const declaration = {
      kind: kind === "use" ? "import" : kind === "fn" ? "function" : "other",
      start: prefixItem.start,
      end: tokens[end].end,
    };

    declarations.push(declaration);
    cursor = end + 1;
  }

  edit.separate(declarations);
}

function innerAttribute(tokens: Token[], cursor: number): number | undefined {
  const [hash, bang, bracket] = tokens.slice(cursor, cursor + 3);
  if (hash?.value === "#" && bang?.value === "!" && bracket?.value === "[") {
    return bracket.close;
  }
  return undefined;
}

function itemEnd(
  tokens: Token[],
  edit: Spacing,
  start: number,
  limit: number,
  kind: string,
) {
  for (let index = start; index < limit; index++) {
    const token = tokens[index];
    if (token.value === ";") {
      return index;
    }
    if (token.close === undefined) {
      continue;
    }
    if (token.value === "{" && !initializers.has(kind)) {
      if (containers.has(kind) || kind === "fn") {
        scope(tokens, edit, index + 1, token.close);
      }
      return token.close;
    }
    index = token.close;
  }

  return limit - 1;
}
