import { literal } from "../../database/sql/value";
import { mediaLinks, type Reading } from "../catalog";

export const questionBody = `json_object(
  'statement',json(q.statement),'context',json(coalesce(q.context,'null')),
  'answer',q.answer,'choices',json((SELECT json_group_array(json(entry))
    FROM (SELECT json_object('letter',c.letter,'position',c.position,
      'content',json(c.content),'asset',c.asset_id) AS entry
      FROM question_choices c WHERE c.question_id=q.id ORDER BY c.position,c.letter))))`;

export const essayBody = `json_object('title',q.title,'theme',q.theme,
  'context',json(coalesce(q.context,'null')))`;

export function matches(actual: string, target: string) {
  const nodes = (value: string) => `SELECT fullkey,type,atom FROM json_tree(${value})`;
  const left = nodes("a");
  const right = nodes("b");

  return `(WITH pair(a,b) AS MATERIALIZED (VALUES (${actual},${target}))
    SELECT a=b OR (NOT EXISTS (${left} EXCEPT ${right})
      AND NOT EXISTS (${right} EXCEPT ${left})) FROM pair)`;
}

export const metadata = `CASE WHEN json_valid(q.metadata)
  THEN q.metadata ELSE '{}' END`;

export function mediaPresent(review: Reading) {
  const { keys, ids } = mediaLinks(review);
  const clauses = [...keys].map(
    (key) => `EXISTS (SELECT 1 FROM assets WHERE key=${literal(key)})`,
  );

  for (const id of ids) {
    clauses.push(`EXISTS (SELECT 1 FROM assets WHERE id=${literal(id)})`);
  }

  return clauses.join(" AND ") || "1";
}
