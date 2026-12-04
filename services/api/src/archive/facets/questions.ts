import { examBoards } from "../affiliations";
import { phaseLabel } from "../phases";
import { bankQuestion } from "../practice/filters";
import { Facets } from "./aggregate";

const counts = `
  editions AS MATERIALIZED (
    SELECT e.id AS examId,e.year,${phaseLabel} AS phase,n.count
    FROM (SELECT exam_id,count(*) AS count FROM student_questions q
      WHERE ${bankQuestion} GROUP BY exam_id) n
    JOIN exams e ON e.id=n.exam_id JOIN institutions i ON i.id=e.institution_id
  ), disciplines AS MATERIALIZED (
    SELECT s.id,s.slug,s.name,s.area,s.position,n.count
    FROM (SELECT subject_id,count(*) AS count FROM student_questions q
      WHERE subject_id IS NOT NULL AND ${bankQuestion} GROUP BY subject_id) n
    JOIN subjects s ON s.id=n.subject_id
  )
`;

const groups = {
  institutions: {
    columns: "slug name shortName count",
    query: `SELECT i.slug,i.name,i.short_name AS shortName,sum(editions.count) AS count
      FROM editions JOIN (${examBoards}) link ON link.examId=editions.examId
      JOIN institutions i ON i.id=link.boardId GROUP BY i.id ORDER BY i.slug`,
  },
  years: {
    columns: "year questionCount",
    query: `SELECT year,sum(count) AS questionCount FROM editions
      GROUP BY year ORDER BY year DESC`,
  },
  phases: {
    columns: "value count",
    query: `SELECT phase AS value,sum(count) AS count FROM editions
      WHERE phase IS NOT NULL GROUP BY phase ORDER BY phase`,
  },
  subjects: {
    columns: "id slug name area count",
    query: "SELECT * FROM disciplines ORDER BY position,name",
  },
  areas: {
    columns: "area count",
    query:
      "SELECT area,sum(count) AS count FROM disciplines GROUP BY area ORDER BY area",
  },
  difficulties: {
    columns: "difficulty count",
    query: `SELECT difficulty,count(*) AS count FROM student_questions q
      WHERE difficulty IS NOT NULL AND ${bankQuestion}
      GROUP BY difficulty ORDER BY difficulty`,
  },
  kinds: {
    columns: "kind count",
    query: `SELECT kind,count(*) AS count FROM student_questions q
      WHERE ${bankQuestion} GROUP BY kind ORDER BY kind`,
  },
};

export const questionFacets = new Facets(counts, groups);
