import { firstItems, invalid, page, term } from "../../runtime";
import type { ExamScope } from "../languages";
import { type QuestionReference, questionReference } from "../search";
import { questionFilters } from "./filters";
import {
  bookletFields,
  bookletTables,
  question,
  questionFields,
  questionTables,
} from "./summary";

const chronological = `
  exams e JOIN institutions i ON i.id=e.institution_id
  CROSS JOIN student_questions q ON q.exam_id=e.id
`;

const searchable = `
  student_questions q JOIN exams e ON e.id=q.exam_id
  JOIN institutions i ON i.id=e.institution_id
`;

const orders: Record<string, string> = {
  recentes: "e.year DESC",
  antigas: "e.year",
  dificuldade: "CASE q.difficulty WHEN 'facil' THEN 1 WHEN 'medio' THEN 2 ELSE 3 END",
  relevancia: "e.year DESC",
};

export async function questionRows(
  db: D1Database,
  params: URLSearchParams,
  examIds?: ExamScope,
) {
  const reference = await questionReference(db, term(params, "busca"));
  const result = await page(db, params, selection(params, reference, examIds));

  return { ...result, items: result.items.map(question) };
}

export async function questionHits(
  db: D1Database,
  params: URLSearchParams,
  limit: number,
) {
  const reference = await questionReference(db, term(params, "busca"));
  const hits = await firstItems(db, selection(params, reference), limit);

  return { items: hits.map(question), intent: reference.intent };
}

function selection(
  params: URLSearchParams,
  reference: QuestionReference,
  examIds?: ExamScope,
) {
  const { filter, examFirst } = questionFilters(params, reference, examIds);
  const order = term(params, "ordem") || "recentes";

  if (!Object.hasOwn(orders, order)) {
    invalid();
  }

  if (examIds && !Array.isArray(examIds)) {
    return {
      fields: bookletFields,
      from: bookletTables,
      bindings: [examIds.variant],
      filter,
      order: "o.number,q.id",
    };
  }

  return {
    fields: questionFields,
    from: examFirst && order !== "dificuldade" ? chronological : searchable,
    hydrate: { alias: "q", from: questionTables },
    filter,
    order: examIds ? "q.number,q.id" : `${orders[order]},e.id,q.number,q.id`,
  };
}
