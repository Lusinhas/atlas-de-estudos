import { lessonKindSchema } from "@atlas/core";
import { covers } from "../../media";
import { areas, Filter, page, term, values } from "../../runtime";
import { inCollection, strategiesCourse } from "../collections/scope";
import { lessonFacets, strategyFacets } from "../facets";
import {
  type LessonRow,
  lesson,
  lessonFields,
  lessonOrder,
  lessonTables,
  published,
} from "./projection";

export async function lessonList(
  db: D1Database,
  q: URLSearchParams,
  dedicated = false,
) {
  const selected = term(q, "curso", 120);
  const strategies = dedicated || selected === strategiesCourse;
  const filter = new Filter();
  filter.add(published);
  filter.add(inCollection(strategies));
  filter.search(q, "lessons", "l");
  filter.list("l.kind", values(q, "tipos", lessonKindSchema.options));
  filter.list("c.area", values(q, "area", areas));

  if (selected && selected !== strategiesCourse) {
    filter.add(
      `
        (c.slug=? OR EXISTS(SELECT 1
        FROM course_lessons cl JOIN courses cc ON cc.id=cl.course_id
        WHERE cl.lesson_id=l.id AND cc.slug=?))
      `,
      selected,
      selected,
    );
  }

  const [result, facets] = await Promise.all([
    page<LessonRow>(db, q, {
      fields: lessonFields,
      from: lessonTables,
      filter,
      order: lessonOrder,
      hydrate: { alias: "l", from: lessonTables },
    }),
    (strategies ? strategyFacets : lessonFacets).read(db),
  ]);

  return {
    ...result,
    items: await covers(db, result.items.map(lesson)),
    facets,
  };
}
