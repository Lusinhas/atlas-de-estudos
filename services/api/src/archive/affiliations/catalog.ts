import { rows, unpack } from "../../runtime";
import type { Joined } from "../booklets/registry";
import { bankQuestion } from "../practice/filters";
import { examBoards } from "./records";

export async function boardCoverage(db: D1Database, pairs: Joined[]) {
  const selected = await rows(
    db,
    `
        WITH membership AS MATERIALIZED (${examBoards}), counts AS MATERIALIZED (
          SELECT exam_id,count(*) AS n FROM student_questions q WHERE ${bankQuestion}
          GROUP BY exam_id
        )
        SELECT i.slug,i.name,i.short_name AS shortName,count(link.examId) FILTER (WHERE link.examId NOT IN
          (SELECT value FROM json_each(?))) AS examCount,
          coalesce(sum(counts.n),0) AS questionCount,
          (SELECT json_group_array(year) FROM (SELECT DISTINCT e.year
            FROM membership b JOIN exams e ON e.id=b.examId
            WHERE b.boardId=i.id ORDER BY e.year DESC)) AS years
        FROM institutions i LEFT JOIN membership link ON link.boardId=i.id
        LEFT JOIN counts ON counts.exam_id=link.examId
        GROUP BY i.id
        ORDER BY i.slug
      `,
    JSON.stringify(pairs.map(({ supplement }) => supplement)),
  );

  return selected.map((row) => unpack(row, ["years"]));
}
