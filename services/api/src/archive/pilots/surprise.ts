import { lessonPublicSlug } from "@atlas/core";
import { assessment, assessmentQuestion } from "@atlas/db";
import { rows } from "../../runtime";
import { lessonTables, published } from "../lessons/projection";
import { optionalStudy } from "../study/optional";

interface Candidate {
  lessonId: string;
  slug: string;
  title: string;
  instrument: string;
}

export async function surprise(db: D1Database, course: string) {
  const available = await optionalStudy(
    "lesson_studies",
    rows<Candidate>(
      db,
      `
    SELECT l.id AS lessonId,l.slug,l.title,s.document->'$.assessment' AS instrument
    FROM ${lessonTables} JOIN lesson_studies s ON s.source_key=l.source_key
    WHERE c.slug=? AND ${published} AND json_array_length(s.document,'$.assessment')=3
      AND NOT EXISTS(SELECT 1 FROM json_each(s.document,'$.assessment') item
        WHERE item.value->>'$.sourceKey' IS NOT NULL AND NOT EXISTS (
          SELECT 1 FROM student_questions q WHERE q.source_key=item.value->>'$.sourceKey'
            AND ${assessmentQuestion("q")}))
    ORDER BY m.position,l.position,l.id
  `,
      course,
    ),
  );

  const items = (available ?? []).flatMap(({ instrument, ...item }) => {
    const valid = assessment.safeParse(JSON.parse(instrument));

    return valid.success
      ? [{ ...item, urlSlug: lessonPublicSlug(item.slug, course) }]
      : [];
  });

  return { items };
}
