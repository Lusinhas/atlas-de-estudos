import type { Database } from "bun:sqlite";
import type { Bank } from "../../../../packages/database/src/source";
import { insert } from "./insert";
import { questions } from "./questions";

export function catalog(db: Database, bank: Bank) {
  const createdAt = bank.manifest.createdAt;

  db.transaction(() => {
    const institutions = add(db, "institutions", bank.institutions, createdAt, "slug");
    const subjects = add(
      db,
      "subjects",
      bank.subjects.map(({ parentSlug, ...row }) => row),
      createdAt,
      "slug",
    );
    const exams = add(
      db,
      "exams",
      bank.exams.map(({ institutionSlug, ...row }) => ({
        ...row,
        institutionId: institutions.get(institutionSlug),
      })),
      createdAt,
      "sourceKey",
    );

    for (const { slug, parentSlug } of bank.subjects) {
      if (parentSlug) {
        db.query("UPDATE subjects SET parent_id=? WHERE id=?").run(
          subjects.get(parentSlug) ?? null,
          subjects.get(slug) ?? null,
        );
      }
    }

    questions(db, bank, exams, subjects);
  })();
}

function add<K extends string>(
  db: Database,
  table: string,
  rows: Record<K, string>[],
  createdAt: string,
  field: K,
) {
  const ids = new Map<string, string>();

  for (const row of rows) {
    const id = crypto.randomUUID();
    insert(db, table, { id, ...row, createdAt });
    ids.set(row[field], id);
  }

  return ids;
}
