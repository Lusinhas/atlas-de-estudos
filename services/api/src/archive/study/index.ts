import type { LessonStudyDto } from "@atlas/core";
import { first, type Row } from "../../runtime";
import { questionMaterial, supplements } from "../examples";
import { applyIntroduction } from "../introductions";
import { lessonNotation } from "../notation";
import { studyDocument } from "./document";
import { optionalStudy } from "./optional";
import { readingUnit } from "./unit";

export async function readStudy(
  db: D1Database,
  id: string,
  key: string | null,
  lesson: Row & { course: { id: string; slug: string } },
): Promise<{ content: unknown; study: LessonStudyDto | null }> {
  const row = await optionalStudy(
    "lesson_studies",
    first<{ document: string }>(
      db,
      `
    SELECT json_remove(s.document,'$.assessment','$.assessmentRevised') AS document
    FROM lessons l JOIN lesson_studies s ON s.source_key=l.source_key
    WHERE l.id=?
  `,
      id,
    ),
  );

  const added = supplements(key);
  const content = lessonNotation(key, "content", lesson.content);

  if (!row && !added.length) {
    return { content, study: null };
  }

  const document = studyDocument.parse(
    row
      ? lessonNotation(key, "study", JSON.parse(row.document))
      : { unit: null, concept: null, guided: null, examples: [] },
  );
  const { layout, adaptations, bankExamplesRevised: _revision, ...material } = document;

  if (
    !layout &&
    !added.length &&
    !adaptations?.length &&
    Object.values(material).every(
      (value) => value == null || (Array.isArray(value) && value.length === 0),
    )
  ) {
    return { content, study: null };
  }

  const [questions, unit, reading] = await Promise.all([
    questionMaterial(db, key, document, added),
    readingUnit(db, document.unit, lesson.course.id, lesson.course.slug),
    applyIntroduction(lesson.content, layout, content),
  ]);

  return {
    content: reading.content,
    study: { ...material, ...questions, unit, introduction: reading.introduction },
  };
}
