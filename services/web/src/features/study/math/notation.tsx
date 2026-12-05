import type { ReactNode } from "react";
import { Expression } from "./expression";

export function Notation({ text }: { text: string }) {
  const delimiters = /\\\(([\s\S]+?)\\\)|\\\[([\s\S]+?)\\\]/g;
  const parts: ReactNode[] = [];
  let prior = 0;

  for (const match of text.matchAll(delimiters)) {
    const position = match.index;
    const expression = match[1] ?? match[2];

    parts.push(text.slice(prior, position));
    if (expression) {
      parts.push(
        <Expression
          key={`formula-${position}`}
          source={expression}
          display={match[2] !== undefined}
        />,
      );
    }
    prior = position + match[0].length;
  }

  parts.push(text.slice(prior));

  return parts;
}
