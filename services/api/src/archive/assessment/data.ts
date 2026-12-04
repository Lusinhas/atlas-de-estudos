import { assessmentQuestion } from "@atlas/db";
import { first, institution, rows } from "../../runtime";
import { published } from "../lessons/projection";
import { definition, type StoredAssessment } from "./catalog";

export interface QuestionRow {
  id: string;
  key: string;
  context: string | null;
  statement: string;
  choices: string;
  answer: string;
  year: number;
  institution: string;
}

export async function instrument(db: D1Database, lessonId: string) {
  const row = await first<StoredAssessment>(
    db,
    `SELECT l.source_key AS key,s.document->'$.assessment' AS items,
      coalesce(json_type(s.document,'$.assessmentRevised')='true',0) AS revised
    FROM lessons l
    LEFT JOIN lesson_studies s ON s.source_key=l.source_key
    WHERE l.id=? AND ${published}`,
    lessonId,
  );

  return definition(row);
}

export async function questionRows(db: D1Database, keys: string[]) {
  if (!keys.length) {
    return new Map<string, QuestionRow>();
  }

  const found = await rows<QuestionRow>(
    db,
    `SELECT q.id,q.source_key AS key,q.context,q.statement,q.answer,
      e.year,${institution} AS institution,
      (SELECT json_group_array(json_object('letter',c.letter,'assetId',c.asset_id,
        'content',json(c.content)) ORDER BY c.position,c.letter)
       FROM question_choices c WHERE c.question_id=q.id) AS choices
      FROM student_questions q JOIN exams e ON e.id=q.exam_id
      JOIN institutions i ON i.id=e.institution_id
      WHERE q.source_key IN (SELECT value FROM json_each(?))
        AND ${assessmentQuestion("q")}`,
    JSON.stringify(keys),
  );

  return new Map(found.map((q) => [q.key, q]));
}
