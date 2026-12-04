import { lessonPublicSlug } from "@atlas/core";

import { rows } from "../../runtime";
import { published } from "../lessons/projection";
import type { StudyDocument } from "./document";

interface Lesson {
  title: string;
  slug: string;
}

export async function readingUnit(
  db: D1Database,
  unit: StudyDocument["unit"],
  courseId: string,
  courseSlug: string,
) {
  if (!unit) {
    return null;
  }

  const keys = unit.lessons.map((lesson) => lesson.sourceKey);
  const found = await rows<Lesson>(
    db,
    `
    SELECT l.slug,l.title FROM json_each(?) link
    JOIN lessons l ON l.source_key=link.value JOIN modules m ON m.id=l.module_id
    WHERE ${published} AND m.course_id=? ORDER BY link.key
  `,
    JSON.stringify(keys),
    courseId,
  );

  return {
    ...unit,
    lessons: found.map(({ title, slug }) => ({
      title,
      slug: lessonPublicSlug(slug, courseSlug),
    })),
  };
}
