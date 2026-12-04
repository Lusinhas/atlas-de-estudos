import type { Row, Table } from "../../content";

export function sample<T>(rows: T[], size: number): T[] {
  const length = Math.min(rows.length, size);
  const step = rows.length / length;

  return Array.from({ length }, (_, index) => Math.floor(index * step)).flatMap(
    (start) => rows.slice(start, start + 1),
  );
}

export function samples(tables: Table[], size: number) {
  const questions = tables.find((table) => table.name === "questions");
  const selected = sample(questions?.rows ?? [], size);
  const ids = new Set(selected.map((row) => row.id));

  return (table: Table): Row[] => {
    if (table.name === "question_choices" || table.name === "question_solutions") {
      return table.rows.filter((row) => ids.has(row.question_id));
    }

    return sample(table.rows, size);
  };
}
