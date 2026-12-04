import { z } from "zod";
import { first } from "../../runtime";
import { examReference } from "../booklets/reference";
import { visibleQuestions } from "./index";

const identifier = z.uuid();

interface Occurrence {
  exam: string;
  number: number;
  code: string | null;
  sourceUrl: string | null;
  page: number | null;
  nextQuestionId: string | null;
}

export async function languageNavigation(db: D1Database, variant: string, id: string) {
  if (!identifier.safeParse(variant).success) {
    return null;
  }

  return first<Occurrence>(
    db,
    `WITH visible AS MATERIALIZED (${visibleQuestions})
    SELECT ${examReference} AS exam,v.number,v.code,v.source AS sourceUrl,v.page,
      (SELECT n.id FROM visible n WHERE (n.number,n.id)>(v.number,v.id)
        ORDER BY n.number,n.id LIMIT 1) AS nextQuestionId
    FROM visible v JOIN exams e ON e.id=v.exam JOIN institutions i ON i.id=e.institution_id
    WHERE v.id=? AND json_type(e.metadata,'$.relatedExamSourceKey')='text'`,
    variant,
    id,
  );
}
