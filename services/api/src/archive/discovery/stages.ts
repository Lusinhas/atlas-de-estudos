import { lessonPublicSlug } from "@atlas/core";

import { institution, isRow, object, type Row, rows, unpack } from "../../runtime";

import { statementPreview } from "../previews";
import { publishedActivity } from "../publication";

const lesson = object("l", {
  id: "id",
  slug: "slug",
  title: "title",
  readingMinutes: "reading_minutes",
});
const essay = object("p", { id: "id", slug: "slug", title: "title", year: "year" });
const fields = `
  x.stage_id AS stageId,x.id,x.kind,x.position,x.note,c.slug AS courseSlug,
  ${lesson} AS lesson,${essay} AS essay,
  CASE WHEN q.id IS NOT NULL THEN json_object(
    'id',q.id,'number',q.number,'statementPreview',${statementPreview("q", 280)},
    'difficulty',q.difficulty,
    'exam',json_object('year',e.year,'institution',json(${institution}))
  ) END AS question
`;

export async function stageItems(db: D1Database, trackId: string) {
  const items = await rows<Row & { stageId: string; courseSlug: string | null }>(
    db,
    `
    SELECT ${fields} FROM training_items x
    JOIN training_stages s ON s.id=x.stage_id
    LEFT JOIN lessons l ON l.id=x.lesson_id
      AND julianday(l.published_at)<=julianday('now')
    LEFT JOIN modules m ON m.id=l.module_id LEFT JOIN courses c ON c.id=m.course_id
    LEFT JOIN student_questions q ON q.id=x.question_id LEFT JOIN exams e ON e.id=q.exam_id
    LEFT JOIN institutions i ON i.id=e.institution_id
    LEFT JOIN student_essay_prompts p ON p.id=x.essay_prompt_id
    WHERE s.track_id=? AND ${publishedActivity} ORDER BY x.position,x.id
  `,
    trackId,
  );
  const grouped = new Map<string, Row[]>();

  for (const row of items) {
    const { stageId, courseSlug, ...fields } = row;
    const item = unpack(fields, ["lesson", "question", "essay"]);

    if (courseSlug && isRow(item.lesson) && typeof item.lesson.slug === "string") {
      item.lesson.courseSlug = courseSlug;
      item.lesson.urlSlug = lessonPublicSlug(item.lesson.slug, courseSlug);
    }

    const entries = grouped.get(stageId) ?? [];
    entries.push(item);
    grouped.set(stageId, entries);
  }

  return grouped;
}
