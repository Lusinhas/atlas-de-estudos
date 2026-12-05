import { lessonPublicSlug, lessonSlugCandidates } from "@atlas/core";
import { assets, covers } from "../../media";
import { first, missing, rows } from "../../runtime";
import { courseNavigation } from "../curriculum";
import { explained, publicNotes, studyTables } from "../notes";
import { readStudy } from "../study";
import { neighbors } from "./neighbors";
import {
  type LessonRow,
  lesson,
  lessonFields,
  lessonTables,
  published,
} from "./projection";

type ReaderRow = LessonRow & { sourceKey: string | null };

export async function reader(db: D1Database, parts: string[]) {
  const slug = parts.at(-1);

  if (!slug || parts.length > 2) {
    missing();
  }

  const course = parts.length === 2 ? parts[0] : undefined;
  const entry = await lookup(db, slug, course);

  if (!entry) {
    missing();
  }

  const { sourceKey, ...row } = entry;
  const detail = lesson(row);
  const material = readStudy(db, entry.id, sourceKey, detail).then((result) =>
    publicNotes(sourceKey, result),
  );
  const [adjacent, attached, reading] = await Promise.all([
    courseNavigation(db, detail.course, entry.id).then((curriculum) =>
      neighbors(db, entry.id, detail.course, curriculum),
    ),
    material.then(({ content, study }) => assets(db, study, content, detail)),
    material,
  ]);
  const { previous, next } = adjacent;
  const courseSlug = detail.course.slug;
  const current = { ...detail, content: explained(reading.content, courseSlug) };
  const related = [current, ...(previous ? [previous] : []), ...(next ? [next] : [])];
  const decorated = await covers(db, related);

  return {
    lesson: decorated[0],
    stage: adjacent.stage,
    study: reading.study && {
      ...studyTables(reading.study, courseSlug),
      ...adjacent.progress,
    },
    assets: attached,
    previous: previous ? decorated[1] : null,
    next: next ? decorated.at(-1) : null,
  };
}

async function lookup(db: D1Database, slug: string, course?: string) {
  const base = `FROM ${lessonTables} WHERE ${published}`;
  const fields = `SELECT ${lessonFields},l.content,l.source_key AS sourceKey`;

  if (!course) {
    return first<ReaderRow>(db, `${fields} ${base} AND l.slug=?`, slug);
  }

  const options = JSON.stringify(lessonSlugCandidates(course, slug));
  const found = await first<ReaderRow>(
    db,
    `
    ${fields} FROM json_each(?) option CROSS JOIN lessons l ON l.slug=option.value
    JOIN modules m ON m.id=l.module_id JOIN courses c ON c.id=m.course_id
    WHERE ${published} AND c.slug=? ORDER BY option.key LIMIT 1
  `,
    options,
    course,
  );

  if (found) {
    return found;
  }

  const candidates = await rows<Pick<LessonRow, "id" | "slug">>(
    db,
    `SELECT l.id,l.slug ${base} AND c.slug=?`,
    course,
  );
  const match = candidates.find((item) => lessonPublicSlug(item.slug, course) === slug);

  return match ? first<ReaderRow>(db, `${fields} ${base} AND l.id=?`, match.id) : null;
}
