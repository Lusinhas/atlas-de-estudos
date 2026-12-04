import { readFileSync } from "node:fs";

import { institution } from "../../../packages/database/src/source/contracts";

const previous = new Map([
  ["santa-casa", ["Faculdade de Ciências Médicas da Santa Casa"]],
  [
    "unesp",
    [
      "Universidade Estadual Paulista",
      "Universidade Estadual Paulista Júlio de Mesquita Filho",
    ],
  ],
]);

interface Board {
  slug: string;
  name: string;
  shortName: string;
}

let boards: Map<string, Board> | undefined;

export function institutions() {
  if (!boards) {
    const location = new URL(
      "../../../services/api/data/booklets.json",
      import.meta.url,
    );
    const file = JSON.parse(readFileSync(location, "utf8"));
    const rows = institution.array().parse(file.institutions);
    boards = new Map(rows.map((row) => [row.slug, row]));
  }

  return boards;
}

export function earlierNames(board: Board): string[] {
  return [board.shortName, ...(previous.get(board.slug) ?? [])].filter(
    (name) => name !== board.name,
  );
}

export function fullName(row: Board): string {
  const board = institutions().get(row.slug);
  const name = row.name.toLocaleLowerCase("pt-BR");

  if (
    board &&
    earlierNames(board).some((prior) => prior.toLocaleLowerCase("pt-BR") === name)
  ) {
    return board.name;
  }

  return row.name;
}
