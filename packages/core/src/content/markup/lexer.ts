const styles = {
  b: "strong",
  strong: "strong",
  i: "em",
  em: "em",
  u: "underline",
  sup: "sup",
  sub: "sub",
} as const;

export type Style = (typeof styles)[keyof typeof styles];
export type Atom =
  | { type: "text"; value: string }
  | { type: "math"; tex: string; display: boolean };
type Token = Atom | { type: "tag"; style: Style; closing: boolean };

export function* tokens(input: string): Generator<Token> {
  const marker = /\[(\/?)(b|strong|i|em|u|sup|sub)\]|\\{1,2}([[(])/gi;
  const missing = new Set<string>();
  let start = 0;

  for (let hit = marker.exec(input); hit; hit = marker.exec(input)) {
    let token: Token;

    if (hit[2]) {
      const style = styles[hit[2].toLowerCase() as keyof typeof styles];
      token = { type: "tag", style, closing: hit[1] === "/" };
    } else {
      const formula = readFormula(input, marker.lastIndex, hit[0], missing);

      if (!formula) {
        continue;
      }

      token = formula.token;
      marker.lastIndex = formula.next;
    }

    if (start < hit.index) {
      yield { type: "text", value: input.slice(start, hit.index) };
    }

    start = marker.lastIndex;

    if (token.type !== "math" || token.tex) {
      yield token;
    }
  }

  if (start < input.length) {
    yield { type: "text", value: input.slice(start) };
  }
}

function readFormula(
  input: string,
  start: number,
  opening: string,
  missing: Set<string>,
) {
  const display = opening.endsWith("[");
  const prefix = opening.slice(0, -1);
  const terminator = prefix + (display ? "]" : ")");

  if (missing.has(terminator)) {
    return;
  }

  const end = input.indexOf(terminator, start);

  if (end < 0) {
    missing.add(terminator);

    return;
  }

  const encoded = input.slice(start, end).trim();
  const tex = prefix.length === 2 ? encoded.replaceAll(prefix, "\\") : encoded;
  const token: Atom = { type: "math", display, tex };

  return { token, next: end + terminator.length };
}
