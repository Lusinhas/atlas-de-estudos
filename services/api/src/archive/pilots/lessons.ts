import { lessonPublicSlug } from "@atlas/core";
import { bankExamples } from "@atlas/db";
import { rows } from "../../runtime";
import { restrictions } from "../examples";
import { lessonTables, published } from "../lessons/projection";
import { optionalStudy } from "../study/optional";
import { candidates, lessonSources, selected } from "./selection";

interface Reading {
  id: string;
  sourceKey: string;
  slug: string;
  title: string;
  readingMinutes: number;
  courseSlug: string;
  links: string | null;
}

const currentLinks = `CASE WHEN s.document->>'$.bankExamplesRevised'=1
  THEN coalesce(s.document->'$.bankExamples','[]') END`;

export async function availableLessons(db: D1Database, id?: string) {
  const scope = id ? "AND l.id=?" : "";
  const found = await optionalStudy(
    "lesson_studies",
    rows<Reading>(
      db,
      `SELECT l.id,l.source_key AS sourceKey,l.slug,l.title,
      l.reading_minutes AS readingMinutes,c.slug AS courseSlug,${currentLinks} AS links
      FROM ${lessonTables} LEFT JOIN lesson_studies s ON s.source_key=l.source_key
      WHERE ${published} AND l.source_key IN (SELECT value FROM json_each(?)) ${scope}
      ORDER BY l.reading_minutes,c.position,m.position,l.position,l.id`,
      JSON.stringify([...lessonSources.keys()]),
      ...(id ? [id] : []),
    ),
  );
  const lessons = await Promise.all((found ?? []).map(currentSelection));
  const bank = await candidates(
    db,
    lessons.flatMap(({ keys }) => keys),
  );

  return lessons.flatMap(({ keys, lesson }) => {
    const questions = selected(bank, keys).slice(0, 5);

    return questions.length === 5 ? [{ lesson, questions }] : [];
  });
}

async function currentSelection({ sourceKey, links, ...lesson }: Reading) {
  const curated = lessonSources.get(sourceKey) ?? [];
  const references = links ? bankExamples.parse(JSON.parse(links)) : undefined;
  const review = await restrictions(sourceKey, references);
  const allowed = review && new Set(review.map((item) => item.sourceKey));

  return {
    lesson,
    keys: allowed ? curated.filter((key) => allowed.has(key)) : curated,
  };
}

export function summary({
  id,
  slug,
  title,
  courseSlug,
  readingMinutes,
}: Omit<Reading, "sourceKey" | "links">) {
  return {
    id,
    courseSlug,
    urlSlug: lessonPublicSlug(slug, courseSlug),
    title,
    readingMinutes,
  };
}
