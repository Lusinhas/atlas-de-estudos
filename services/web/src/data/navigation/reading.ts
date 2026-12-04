import type { LessonSummaryDto } from "@atlas/core";
import { route } from "./paths";

export const strategyCourse = "estrategias-de-prova";
export const strategyPath = "/treinos/estrategias";

export function readingPath(course: string, slug?: string) {
  const path = course === strategyCourse ? strategyPath : route("aulas", course);

  return slug ? path + route(slug) : path;
}

export function readingNoun(course: string) {
  return course === strategyCourse ? "Estratégia" : "Aula";
}

export function canonicalReading(path: string) {
  const old = `/aulas/${strategyCourse}`;

  return path === old || path.startsWith(`${old}/`)
    ? strategyPath + path.slice(old.length)
    : path;
}

export function lessonPath(
  item: Pick<LessonSummaryDto, "course" | "urlSlug" | "slug">,
) {
  return readingPath(item.course.slug, item.urlSlug || item.slug);
}
