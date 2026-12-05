import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { ContentBlock } from "@atlas/core";

type Lesson = {
  sourceKey: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  kind: string;
  content: ContentBlock[];
};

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
  before: [Version, ...Version[]];
  parts: [Part, Part];
  course: string;
}

export function dividedCourse() {
  const path = resolve(import.meta.dir, "../../../../services/api/data/divisions");
  const [division] = JSON.parse(readFileSync(resolve(path, "matematica.json"), "utf8"));

  if (!Array.isArray(division?.before) || !division.before.length) {
    throw new Error("A divisão precisa de uma versão original.");
  }

  return { ...division, course: "matematica" } as Division;
}
