import { first, type Row, rows } from "../../runtime";
import type { courseNavigation } from "../curriculum";
import { optionalStudy } from "../study/optional";
import {
  type LessonRow,
  lesson,
  lessonFields,
  lessonTables,
  published,
} from "./projection";

interface Edges {
  previous: string | null;
  next: string | null;
  position: number;
  total: number;
}

const columns = `
  l.id,lag(l.id) OVER path AS previous,lead(l.id) OVER path AS next,
  row_number() OVER path AS position,count(*) OVER () AS total
`;

export async function neighbors(
  db: D1Database,
  id: string,
  course: { id: string; slug: string },
  curriculum: Awaited<ReturnType<typeof courseNavigation>>,
) {
  const editorial =
    curriculum?.edges ??
    (await optionalStudy(
      "course_study_orders",
      first<Edges>(
        db,
        `
    SELECT * FROM (SELECT ${columns}
      FROM course_study_orders o JOIN json_each(o.lessons) entry
      JOIN lessons l ON l.source_key=entry.value JOIN modules m ON m.id=l.module_id
      WHERE o.course_slug=? AND m.course_id=? AND ${published}
      WINDOW path AS (ORDER BY entry.key)
    ) WHERE id=?
  `,
        course.slug,
        course.id,
        id,
      ),
    ));
  const order =
    editorial ??
    (await first<Edges>(
      db,
      `
    SELECT * FROM (SELECT ${columns}
      FROM lessons l JOIN modules m ON m.id=l.module_id
      WHERE m.course_id=? AND ${published}
      WINDOW path AS (ORDER BY m.position,l.position,l.id)
    ) WHERE id=?
  `,
      course.id,
      id,
    ));

  const found = await rows<LessonRow>(
    db,
    `
    SELECT ${lessonFields} FROM ${lessonTables} WHERE ${published} AND l.id IN (?,?)
  `,
    order?.previous ?? null,
    order?.next ?? null,
  );
  const lessons = new Map<string, Row>(found.map((row) => [row.id, lesson(row)]));

  return {
    stage: curriculum?.stage ?? null,
    previous: order?.previous ? (lessons.get(order.previous) ?? null) : null,
    next: order?.next ? (lessons.get(order.next) ?? null) : null,
    progress: editorial
      ? { coursePosition: editorial.position, courseTotal: editorial.total }
      : {},
  };
}
