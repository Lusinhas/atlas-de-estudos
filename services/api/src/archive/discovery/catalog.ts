import type { InstitutionRefDto } from "@atlas/core";
import { first, rows } from "../../runtime";
import { boardCoverage } from "../affiliations";
import { booklets, type Joined } from "../booklets";
import { inCollection } from "../collections/scope";
import { lessonTables, published } from "../lessons/projection";
import { bankQuestion } from "../practice/filters";

export async function institutions(db: D1Database) {
  const items = await rows<Pick<InstitutionRefDto, "slug" | "shortName">>(
    db,
    "SELECT slug, short_name AS shortName FROM institutions ORDER BY slug",
  );

  return { items };
}

export async function totals(db: D1Database, pairs: Joined[]) {
  return first(
    db,
    `
      SELECT
        (SELECT count(*) FROM institutions) AS institutions,
        (SELECT count(*) FROM exams)-? AS exams,
        (SELECT count(*) FROM student_questions q WHERE ${bankQuestion}) AS questions,
        (SELECT count(*) FROM ${lessonTables}
          WHERE ${published} AND ${inCollection(false)}) AS lessons,
        (SELECT count(*) FROM student_essay_prompts) AS essays,
        (SELECT count(*) FROM training_tracks) AS trainingTracks
    `,
    pairs.length,
  );
}

export async function areaSummary(db: D1Database) {
  return rows(
    db,
    `
      SELECT s.area, count(DISTINCT s.id) AS subjectCount, count(q.rowid) AS
      questionCount
      FROM subjects s
      LEFT JOIN student_questions q ON q.subject_id=s.id AND ${bankQuestion}
      GROUP BY s.area
      ORDER BY s.area
    `,
  );
}

export async function catalog(db: D1Database) {
  const pairs = await booklets(db);
  const [institutions, areas, subjects, years, counts] = await Promise.all([
    boardCoverage(db, pairs),
    areaSummary(db),
    rows(
      db,
      `
        SELECT s.id, s.slug, s.name, s.area, s.parent_id AS parentId, count(q.rowid) AS
        questionCount
        FROM subjects s
        LEFT JOIN student_questions q ON q.subject_id=s.id AND ${bankQuestion}
        GROUP BY s.id
        ORDER BY s.position, s.name
      `,
    ),
    rows(
      db,
      `
        SELECT e.year, count(*) AS questionCount
        FROM student_questions q JOIN exams e ON e.id=q.exam_id
        WHERE ${bankQuestion}
        GROUP BY e.year
        ORDER BY e.year DESC
      `,
    ),
    totals(db, pairs),
  ]);

  return {
    institutions,
    areas,
    subjects,
    years,
    totals: counts,
  };
}
