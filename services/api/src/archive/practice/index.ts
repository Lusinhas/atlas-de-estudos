import { disputedAnswer } from "@atlas/db";
import { missing, type Row, unpack } from "../../runtime";
import { nextInBooklet } from "../booklets";
import { questionMedia } from "../credits";
import { languageNavigation } from "../languages/navigation";
import { printedQuestion } from "../paragraphs";
import { missingTranscription } from "../publication";
import {
  question,
  questionFields,
  questionTables,
  rawQuestionTables,
  solutionFields,
} from "./summary";

export * from "./exams";
export * from "./questions";

const nextQuestion = `, (
  SELECT next.id FROM student_questions next
  WHERE next.exam_id=q.exam_id AND (next.number,next.id)>(q.number,q.id)
  ORDER BY next.number,next.id LIMIT 1
) AS nextQuestionId`;

export async function questionDetail(
  db: D1Database,
  id: string,
  view: "student" | "editor" = "student",
  booklet?: string,
) {
  const { entry, choiceRows, stored } = await readQuestion(db, id, view === "student");
  const { printKey, archiveKey, ...record } = entry;

  if (view === "student") {
    const context = booklet && (await languageNavigation(db, booklet, id));

    if (context) {
      Object.assign(record, context);
    } else {
      record.nextQuestionId = await nextInBooklet(db, archiveKey, {
        id: record.id,
        number: record.number,
        nextQuestionId: record.nextQuestionId,
      });
    }
  }

  const raw: Row = question(record);
  const solution = stored && unpack(stored, ["steps", "parts"]);
  const options = choiceRows.map((row) => unpack(row, ["content"]));
  const student = view === "student";
  const printed = student
    ? await printedQuestion(printKey, raw, options)
    : { material: raw, choices: options };
  const { material, ...media } = await questionMedia(
    db,
    student ? raw.exam : null,
    printed,
    solution,
  );

  return { ...material, ...media };
}

async function readQuestion(db: D1Database, id: string, student: boolean) {
  const metadata = student
    ? `json_remove(CASE WHEN ${disputedAnswer("q")}
        THEN json_set(q.metadata,'$.keyDisputed',json('true'))
        ELSE q.metadata END,'$.solutionHistory')`
    : "q.metadata";
  const query = `
    SELECT ${questionFields}, q.statement, q.context, q.answer, ${metadata} AS metadata,
      q.source_key AS printKey,e.source_key AS archiveKey
      ${student ? nextQuestion : ""}
    FROM ${student ? questionTables : rawQuestionTables}
    WHERE q.id=?
  `;
  const visible = student
    ? " AND question_id IN (SELECT id FROM student_questions WHERE id=?1)"
    : "";
  const choices = `
    SELECT id,letter,position,content,asset_id AS assetId FROM question_choices
    WHERE question_id=?1${visible} ORDER BY position,letter
  `;
  const solution = `SELECT ${solutionFields} FROM question_solutions WHERE question_id=?1${visible}`;
  const statements = [query, choices, solution].map((sql) => db.prepare(sql).bind(id));
  const [question, options, resolution] = await db.batch<Row>(statements);
  const entry = question?.results[0];

  if (!entry && student) {
    return missingTranscription(db, "questions", id);
  }

  if (!entry) {
    missing();
  }

  return {
    entry,
    choiceRows: options?.results ?? [],
    stored: resolution?.results[0] ?? null,
  };
}
