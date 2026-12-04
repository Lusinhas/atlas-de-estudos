import { Filter, rows } from "../../runtime";
import {
  type LessonRow,
  lesson,
  lessonFields,
  lessonOrder,
  lessonTables,
  published,
} from "../lessons/projection";
import { inCollection, strategiesCourse } from "./scope";

export async function readingHits(
  db: D1Database,
  params: URLSearchParams,
  limit: number,
) {
  const filter = new Filter();
  filter.add(published);
  filter.search(params, "lessons", "l");
  const selection = (strategies: boolean) => `
    SELECT ${lessonFields} FROM ${lessonTables}
    ${filter.where} AND ${inCollection(strategies)} ORDER BY ${lessonOrder} LIMIT ?
  `;
  const found = await rows<LessonRow>(
    db,
    `SELECT * FROM (${selection(false)}) UNION ALL SELECT * FROM (${selection(true)})`,
    ...filter.args,
    limit,
    ...filter.args,
    limit,
  );

  const items = found
    .map(lesson)
    .map((item) => ({ ...item, courseSlug: item.course.slug }));

  return {
    lessons: items.filter((item) => item.courseSlug !== strategiesCourse),
    strategies: items.filter((item) => item.courseSlug === strategiesCourse),
  };
}
