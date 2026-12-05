import type { MarkupNode } from "@atlas/core";
import { Fragment, type ReactNode } from "react";
import { locatedText } from "../typography/locator";
import { follows, type Term } from "./terms";

export class NoteCalls {
  constructor(
    private readonly prefix: string,
    private readonly entries: Term[],
  ) {}

  target(index: number) {
    return `${this.prefix}-${index}`;
  }

  mark(number: string, before: string) {
    const index = this.entries.findIndex(
      (entry) => entry.number === number && follows(before, entry.label),
    );
    const entry = this.entries[index];

    if (entry) {
      return (
        <sup>
          <a
            href={`#${this.target(index)}`}
            role="doc-noteref"
            aria-label={`Nota ${number}, ${entry.label}`}
          >
            {number}
          </a>
        </sup>
      );
    }
  }

  text(value: string, lead: string) {
    const parts: ReactNode[] = [];
    let offset = 0;

    for (const match of value.matchAll(/[⁰¹²³⁴⁵⁶⁷⁸⁹]+/gu)) {
      const number = match[0].normalize("NFKC");
      const link = this.mark(number, lead + value.slice(0, match.index));

      if (link) {
        parts.push(
          <Fragment key={match.index}>
            {locatedText(value.slice(offset, match.index))}
            {link}
          </Fragment>,
        );
        offset = match.index + match[0].length;
      }
    }

    return parts.length
      ? [...parts, locatedText(value.slice(offset))]
      : locatedText(value);
  }
}

export function preceding(node?: MarkupNode): string {
  let last = node;

  while (last && "children" in last) {
    last = last.children.at(-1);
  }

  return last?.type === "text" ? last.value : "";
}
