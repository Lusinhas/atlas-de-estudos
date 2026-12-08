import { Fragment } from "react";
import { keyed } from "~/ui/common/keys";

export function fold(value: string) {
  return value
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLocaleLowerCase("pt-BR")
    .trim();
}

export function Marked({ text, term }: { text: string; term: string }) {
  const parts = keyed(segments(text, fold(term)));

  return parts.map(({ key, value: [part, hit] }) =>
    hit ? (
      <mark className="nb-highlight" key={key}>
        {part}
      </mark>
    ) : (
      <Fragment key={key}>{part}</Fragment>
    ),
  );
}

export function segments(text: string, term: string): [string, boolean][] {
  const { folded, starts, ends } = index(text);
  const parts: [string, boolean][] = [];
  let cursor = 0;
  let found = term ? folded.indexOf(term) : -1;

  while (found >= 0) {
    const start = starts[found];
    const end = ends[found + term.length - 1];

    parts.push([text.slice(cursor, start), false], [text.slice(start, end), true]);
    cursor = end;
    found = folded.indexOf(term, found + term.length);
  }

  parts.push([text.slice(cursor), false]);

  return parts.filter(([part]) => part);
}

function index(text: string) {
  const starts: number[] = [];
  const ends: number[] = [];
  let folded = "";
  let offset = 0;

  for (const character of text) {
    const piece = character
      .normalize("NFD")
      .replace(/\p{M}/gu, "")
      .toLocaleLowerCase("pt-BR");

    for (let unit = 0; unit < piece.length; unit += 1) {
      starts.push(offset);
      ends.push(offset + character.length);
    }

    folded += piece;
    offset += character.length;
  }

  return { folded, starts, ends };
}
