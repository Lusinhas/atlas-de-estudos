import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { SourcePackage } from "../../../../packages/database/src/source";

type Lesson = SourcePackage["lessons"][number];
type Version = Pick<Lesson, "content" | "title"> &
  Partial<Pick<Lesson, "subtitle" | "kind">>;
type Part = Pick<
  Lesson,
  "sourceKey" | "slug" | "title" | "subtitle" | "kind" | "content"
> & {
  id: string;
  readingMinutes: number;
  tags: string[];
  revisions?: { block: number; from: string }[];
};

export interface Division {
  before: Version[];
  parts: [Part, Part];
  course: string;
}

export function dividedCourse() {
  const path = resolve(import.meta.dir, "../../../../services/api/data/divisions");
  const [division] = JSON.parse(readFileSync(resolve(path, "matematica.json"), "utf8"));

  return { ...division, course: "matematica" } as Division;
}
