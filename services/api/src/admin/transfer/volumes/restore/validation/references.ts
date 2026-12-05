import { references } from "../../../../../media/references";
import { isRow, type Row } from "../../../../../runtime";
import { batches } from "../data/batches";

const fields: Record<string, string> = {
  parentId: "subjects",
  examId: "exams",
  institutionId: "institutions",
  subjectId: "subjects",
  topicId: "subjects",
  moduleId: "modules",
  coverAssetId: "assets",
  assetId: "assets",
};

export function constraints(records: Row[]) {
  const target = new Map<string, Set<string>>();
  const media = new Set<string>();

  for (const row of records) {
    const choices = Array.isArray(row.choices) ? row.choices.filter(isRow) : [];
    const related = [row, ...choices];

    for (const data of related) {
      for (const [key, table] of Object.entries(fields)) {
        const value = data[key];

        if (typeof value === "string") {
          const ids = target.get(table) ?? new Set();
          ids.add(value);
          target.set(table, ids);
        }
      }
    }

    for (const value of references([
      row.content,
      row.context,
      row.statement,
      row.solution,
      ...choices.map((item) => item.content),
    ])) {
      media.add(value);
    }
  }

  const clauses: string[] = [];
  const args: string[] = [];
  const relations = Array.from(target, ([table, ids]) => ({
    table,
    ids,
    match: "t.id=r.value",
  }));
  relations.push({
    table: "assets",
    ids: media,
    match: "t.key=r.value OR t.id=r.value",
  });

  for (const { table, ids, match } of relations) {
    for (const { input } of batches([...ids], (id) => id)) {
      clauses.push(`NOT EXISTS(SELECT 1 FROM json_each(?) r WHERE NOT EXISTS
        (SELECT 1 FROM ${table} t WHERE ${match}))`);
      args.push(input);
    }
  }

  return { guard: clauses.join(" AND ") || "1", args };
}
