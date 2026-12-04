import { covers } from "../../media";
import { integer, invalid, now, rows, term } from "../../runtime";
import { booklets } from "../booklets";
import { inCollection, readingHits } from "../collections";
import {
  type LessonRow,
  lesson,
  lessonFields,
  lessonOrder,
  lessonTables,
  published,
} from "../lessons";
import { examList, questionHits, questionRows } from "../practice";
import { promptHits, prompts } from "../writing";
import { areaSummary, totals } from "./catalog";
import { trainings } from "./training";

export async function dashboard(db: D1Database) {
  const q = new URLSearchParams({ porPagina: "6" });
  const pairs = await booklets(db);
  const [counts, areas, exams, questions, lessons, essays, tracks] = await Promise.all([
    totals(db, pairs),
    areaSummary(db),
    examList(db, q, pairs),
    questionRows(db, q),
    rows<LessonRow>(
      db,
      `
        SELECT ${lessonFields}
        FROM ${lessonTables}
        WHERE ${published} AND ${inCollection(false)}
        ORDER BY l.published_at DESC, ${lessonOrder}
        LIMIT 6
      `,
    ),
    prompts(db, q),
    trainings(db),
  ]);
  const recentLessons = await covers(db, lessons.map(lesson));

  return {
    generatedAt: now(),
    counts,
    areas,
    upcomingExams: exams.items,
    recentQuestions: questions.items,
    recentLessons,
    recentEssays: essays.items,
    trainingTracks: tracks.items,
    dailyPlan: {
      lesson: recentLessons[0] ?? null,
      questions: questions.items,
      essay: essays.items[0] ?? null,
      training: tracks.items[0] ?? null,
    },
  };
}

export async function search(db: D1Database, q: URLSearchParams) {
  const query = term(q, "busca");

  if (query.length < 2) {
    invalid("Digite pelo menos dois caracteres.");
  }

  const limit = integer(q.get("limite"), 12, 20);
  const params = new URLSearchParams({ busca: query, porPagina: String(limit) });
  const [questions, reading, essays] = await Promise.all([
    questionHits(db, params, limit),
    readingHits(db, params, limit),
    promptHits(db, params, limit),
  ]);

  return {
    query,
    intent: questions.intent,
    questions: questions.items,
    ...reading,
    essays,
  };
}
