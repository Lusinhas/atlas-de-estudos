import { lessonPublicSlug } from "@atlas/core";

import { readingPath } from "@/application/data";
import destinations from "./destinations.json";

const registry = new Map(Object.entries(destinations));

export function reviewTarget(label: string) {
  const record = registry.get(label.trim().toLocaleLowerCase("pt-BR"));

  if (!record) {
    return undefined;
  }

  const [course, lesson, anchor] = record;

  if (!course || !lesson || !anchor) {
    return undefined;
  }

  const path = readingPath(course, lessonPublicSlug(lesson, course));

  return { anchor, href: `${path}#${encodeURIComponent(anchor)}` };
}
