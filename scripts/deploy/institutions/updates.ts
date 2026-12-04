import { literal } from "../database/sql/value";

import { earlierNames, institutions } from "./names";

export function nameStatements(): string[] {
  const statements: string[] = [];

  for (const board of institutions().values()) {
    const previous = earlierNames(board);

    if (previous.length) {
      const aliases = previous.map(literal).join(",");
      statements.push(`UPDATE institutions SET name=${literal(board.name)}
        WHERE slug=${literal(board.slug)} AND name IS NOT ${literal(board.name)}
        AND name COLLATE NOCASE IN (${aliases});`);
    }
  }

  return statements;
}
