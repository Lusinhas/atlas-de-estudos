import { object, type Row, subject, unpack } from "../../runtime";

import { examReference } from "../booklets/reference";
import { visibleQuestions } from "../languages";
import { statementPreview } from "../previews";

const topic = object("t", { id: "id", slug: "slug", name: "name" });

const related = `JOIN institutions i ON i.id=e.institution_id
  LEFT JOIN subjects s ON s.id=q.subject_id
  LEFT JOIN subjects t ON t.id=q.topic_id
`;

const examJoin = `JOIN exams e ON e.id=q.exam_id ${related}`;
export const rawQuestionTables = `questions q ${examJoin}`;
export const questionTables = `student_questions q ${examJoin}`;

export const bookletTables = `(${visibleQuestions}) o CROSS JOIN student_questions q ON q.id=o.id
  JOIN exams e ON e.id=o.exam ${related}`;

const fields = (occurrence: "q" | "o", source: string) => `
  q.id, ${occurrence}.number, ${occurrence}.code, q.kind, q.difficulty,
  ${statementPreview("q", 360)} AS statementPreview,
  q.has_solution AS hasSolution, ${source} AS sourceUrl, ${occurrence}.page,
  q.created_at AS createdAt, ${examReference} AS exam, ${subject} AS subject, ${topic} AS topic
`;

export const questionFields = fields("q", "q.source_url");
export const bookletFields = fields("o", "o.source");

export const solutionFields = `
  title, steps, why, parts, source_provider AS sourceProvider,
  source_url AS sourceUrl, source_page AS sourcePage, author, kind
`;

export function question(row: Row) {
  return {
    ...unpack(row, ["subject", "topic", "exam", "statement", "context", "metadata"]),
    hasSolution: !!row.hasSolution,
  };
}
