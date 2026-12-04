import { areas, Filter, invalid, term, values } from "../../runtime";
import { filterBoards, filterEditions } from "../affiliations";
import type { ExamScope } from "../languages";
import { filterPhases } from "../phases";
import type { QuestionReference } from "../search";

export const bankQuestion = `q.rowid NOT IN (
  SELECT rowid FROM questions WHERE kind='redacao'
)`;

export function questionFilters(
  params: URLSearchParams,
  reference: QuestionReference,
  examIds?: ExamScope,
) {
  const filter = new Filter();
  filter.search(reference.text, "questions", "q");
  taxonomy(filter, params);
  filter.list(
    "q.difficulty",
    values(params, "dificuldades", ["facil", "medio", "dificil"]),
  );
  filter.list("q.kind", values(params, "tipos", ["objetiva", "discursiva", "redacao"]));
  solution(filter, params);

  const examFirst = !filter.clauses.length;
  filterEditions(filter, params);
  filterBoards(filter, reference.institutions, "id");

  if (reference.year !== undefined) {
    filter.add("e.year=?", reference.year);
  }

  if (reference.number !== undefined) {
    const number = examIds && !Array.isArray(examIds) ? "o.number" : "q.number";

    filter.add(`${number}=?`, reference.number);
  }

  filterPhases(filter, params);

  if (Array.isArray(examIds)) {
    filter.list("e.id", examIds);
  } else if (!examIds) {
    filter.add(bankQuestion);
  }

  return { filter, examFirst };
}

function taxonomy(filter: Filter, params: URLSearchParams) {
  const selected = values(params, "areas", areas);

  if (selected.length) {
    filter.add(
      `q.subject_id IN (SELECT id FROM subjects
        WHERE area IN (SELECT value FROM json_each(?)))`,
      JSON.stringify(selected),
    );
  }

  const subjects = values(params, "assuntos");

  if (subjects.length) {
    const ids =
      "SELECT id FROM subjects WHERE slug IN (SELECT value FROM json_each(?))";
    const slugs = JSON.stringify(subjects);

    filter.add(`(q.subject_id IN (${ids}) OR q.topic_id IN (${ids}))`, slugs, slugs);
  }
}

function solution(filter: Filter, params: URLSearchParams) {
  const value = term(params, "comResolucao");

  if (value && !["true", "false", "0", "1"].includes(value)) {
    invalid();
  }

  if (value === "true" || value === "1") {
    filter.add("q.has_solution=1");
  }
}
