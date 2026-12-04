import { assessmentQuestion } from "@atlas/db";

import catalog from "../../../resources/pilots.json";
import { rows } from "../../runtime";
import { reservedSources } from "../assessment/catalog";
import { optionalStudy } from "../study/optional";

interface Source {
  key: string;
  id: string;
  board: string;
  year: number;
  number: number;
}

export const lessonSources = new Map(Object.entries(catalog.lessons));

export async function reviewCatalog(db: D1Database) {
  const keys = catalog.reviews.flatMap(({ questions }) => questions);
  const bank = await candidates(db, keys);

  return {
    items: catalog.reviews.map(({ skill, title, questions }) => ({
      skill,
      title,
      questions: selected(bank, questions),
    })),
  };
}

export async function candidates(db: D1Database, keys: string[]) {
  const wanted = [...new Set(keys)].filter((key) => !reservedSources.has(key));

  if (!wanted.length) {
    return new Map<string, Omit<Source, "key">>();
  }

  const eligible = await optionalStudy(
    "lesson_studies",
    rows<Source>(
      db,
      `
    WITH protected AS MATERIALIZED (
      SELECT DISTINCT item.value->>'$.sourceKey' AS key
      FROM lesson_studies s CROSS JOIN json_each(s.document,'$.assessment') item
      WHERE item.value->>'$.sourceKey' IS NOT NULL
    )
    SELECT q.source_key AS key,q.id,i.short_name AS board,e.year,q.number
    FROM json_each(?) wanted CROSS JOIN student_questions q ON q.source_key=wanted.value
    JOIN exams e ON e.id=q.exam_id JOIN institutions i ON i.id=e.institution_id
    JOIN question_solutions s ON s.question_id=q.id
    WHERE ${assessmentQuestion("q")} AND q.has_solution=1
      AND q.source_key NOT IN (SELECT key FROM protected)
      AND (json_array_length(s.steps)>0 OR json_array_length(s.parts)>0
        OR length(trim(s.why))>0)
      AND NOT EXISTS (SELECT 1 FROM question_choices c WHERE c.question_id=q.id
        GROUP BY c.content,c.asset_id HAVING count(*)>1)
  `,
      JSON.stringify(wanted),
    ),
  );

  return new Map((eligible ?? []).map(({ key, ...item }) => [key, item]));
}

export function selected(
  bank: Awaited<ReturnType<typeof candidates>>,
  keys: readonly string[],
) {
  return keys.flatMap((key) => {
    const item = bank.get(key);

    return item ? [item] : [];
  });
}
