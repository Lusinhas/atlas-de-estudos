import type { QuestionSolution } from "@atlas/core";
import { identity } from "../../content/schema";
import { literal } from "../../database/sql/value";
import type { Reading } from "../catalog";
import { archived, archiveStatement } from "../history/sql";
import { matches } from "../sql/compare";
import { atlas, fields } from "./fields";

const shape = fields.map(([key, col]) => {
  const value = key === "steps" || key === "parts" ? `json(s.${col})` : `s.${col}`;

  return `'${key}',${value}`;
});

const actual = `CASE WHEN json_valid(s.steps) AND json_valid(s.parts)
  THEN json_object(${shape.join(",")}) ELSE 'null' END`;
const target = "i.v->'$.solution.original'";

export function solutionReady(review: Reading) {
  if (!review.solution) {
    return "1";
  }

  const compatible = review.formatted
    ? ` OR ${matches(actual, "i.v->'$.formatted'")}`
    : "";

  return `EXISTS (SELECT 1 FROM question_solutions s WHERE s.question_id=q.id
    AND (${matches(actual, target)}${compatible})
    AND ${review.solution.archiveExternal ? archived : "1"})`;
}

export function solutionStatements(
  review: Pick<Reading, "key" | "solution">,
  prefix: string,
  guard: string,
  previous?: QuestionSolution,
) {
  const patch = review.solution;

  const keep = patch?.archiveExternal === true && patch.before?.kind === "externo";

  if (!patch) {
    return [];
  }

  const values = fields.map(([key]) => `json_extract(${target},'$.${key}')`);
  const columns = fields.map(([, column]) => column);
  const from = `FROM questions q,input i WHERE ${guard}`;

  const writes: string[] = [];

  if (!patch.before) {
    const id = literal(identity("solution", review.key));

    writes.push(
      `${prefix} INSERT INTO question_solutions
      (id,question_id,created_at,${columns.join(",")})
      SELECT ${id},q.id,q.created_at,${values.join(",")} ${from}
      AND NOT EXISTS (SELECT 1 FROM question_solutions s WHERE s.question_id=q.id)
      ON CONFLICT(question_id) DO NOTHING;`,
    );
  }

  const stored = matches(actual, "i.v->'$.solution.before'");
  const allowed = [];

  if (patch.before && (atlas(patch.before) || keep)) {
    allowed.push(stored);
  }

  if (previous && atlas(previous)) {
    allowed.push(matches(actual, literal(previous)));
  }

  if (!allowed.length) {
    return writes;
  }

  if (keep) {
    writes.push(archiveStatement(prefix, guard, stored));
  }

  const assign = columns.map((col, i) => `${col}=${values[i]}`);
  writes.push(
    `${prefix} UPDATE question_solutions AS s SET ${assign.join(",")}
    ${from} AND s.question_id=q.id AND (${allowed.join(" OR ")})
    AND ${keep ? archived : "1"} AND NOT ${matches(actual, target)};`,
  );

  return writes;
}
