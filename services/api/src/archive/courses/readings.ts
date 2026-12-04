import { lessonPublicSlug } from "@atlas/core";
import { rows } from "../../runtime";
import { inCollection } from "../collections/scope";
import { lessonTables, published } from "../lessons/projection";

interface ReadingRow {
  id: string;
  slug: string;
  title: string;
  courseSlug: string;
  kind: string;
  readingMinutes: number;
  moduleId: string;
  moduleSlug: string;
  moduleTitle: string;
}

export async function readings(db: D1Database, courseId: string) {
  const result = await rows<ReadingRow>(
    db,
    `
      WITH members(id) AS (
        SELECT l.id FROM modules m JOIN lessons l ON l.module_id=m.id
        WHERE m.course_id=?
        UNION SELECT lesson_id FROM course_lessons WHERE course_id=?
      )
      SELECT l.id,l.slug,l.title,l.kind,l.reading_minutes AS readingMinutes,
        c.slug AS courseSlug,m.id AS moduleId,
        m.slug AS moduleSlug,m.title AS moduleTitle
      FROM ${lessonTables} JOIN members ON members.id=l.id
      WHERE ${published} AND ${inCollection(false)}
      ORDER BY c.position,m.position,l.position,l.id
    `,
    courseId,
    courseId,
  );

  return result.map(({ moduleId, moduleSlug, moduleTitle, ...row }) => ({
    ...row,
    module: { id: moduleId, slug: moduleSlug, title: moduleTitle },
    urlSlug: lessonPublicSlug(row.slug, row.courseSlug),
  }));
}
