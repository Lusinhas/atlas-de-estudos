import { lessonPublicSlug } from "@atlas/core";

import { isRow, object, type Row, unpack } from "../../runtime";

export type LessonRow = Row & { id: string; slug: string; course: string };

const course = object("c", { id: "id", slug: "slug", title: "title", area: "area" });

const module = object("m", { id: "id", slug: "slug", title: "title" });

export const lessonFields = `
  l.id, l.slug, l.title, l.kind, l.subtitle, l.reading_minutes AS readingMinutes,
  l.published_at AS publishedAt, l.position, substr(l.search_text,1,240) AS excerpt,
  l.cover_asset_id AS coverAssetId, ${course} AS course, ${module} AS module
`;

export const lessonTables =
  "lessons l JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id";

export const published =
  "l.published_at IS NOT NULL AND julianday(l.published_at)<=julianday('now')";

export const lessonOrder = "c.position,m.position,l.position,l.id";

export function lesson(row: LessonRow) {
  const data = unpack(row, ["module", "course", "content"]);
  const course = data.course;

  if (
    !isRow(course) ||
    typeof course.slug !== "string" ||
    typeof course.id !== "string"
  ) {
    throw new Error("Curso da aula inválido.");
  }

  return {
    ...data,
    course: { ...course, id: course.id, slug: course.slug },
    urlSlug: lessonPublicSlug(row.slug, course.slug),
  };
}
