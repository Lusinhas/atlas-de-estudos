import { boards, type Filter, invalid, isExamYear, values } from "../../runtime";
import { sharedBoards } from "./records";

export function filterEditions(
  filter: Filter,
  query: URLSearchParams,
  resource: "exam" | "essay" | "model" = "exam",
) {
  const institutions = boards(query);
  const years = values(query, "anos");

  if (years.some((year) => !isExamYear(year))) {
    invalid();
  }

  if (resource === "model") {
    filter.list("i.slug", institutions);
  } else {
    filterBoards(filter, institutions, "slug", resource === "essay");
  }

  filter.list("e.year", years);
}

export function filterBoards(
  filter: Filter,
  identifiers: string[],
  field: "id" | "slug",
  essay = false,
) {
  if (!identifiers.length) {
    return;
  }

  const matches = `SELECT links.examId FROM (${sharedBoards}) links
    JOIN institutions b ON b.id=links.boardId
    WHERE b.${field} IN (SELECT value FROM json_each(?))`;
  const linked = essay
    ? `(e.source_key,e.institution_id) IN (
        SELECT shared.source_key,owner.institution_id FROM student_questions shared
        JOIN exams owner ON owner.id=shared.exam_id WHERE shared.exam_id IN (${matches}))`
    : `e.id IN (${matches})`;
  const names =
    field === "slug" && identifiers.includes("comvest")
      ? [...identifiers, "unicamp"]
      : identifiers;
  const input = JSON.stringify(names);

  filter.add(
    `(i.${field} IN (SELECT value FROM json_each(?)) OR ${linked})`,
    input,
    input,
  );
}
