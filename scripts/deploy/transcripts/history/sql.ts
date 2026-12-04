import { matches } from "../sql/compare";

const source = "i.v->'$.solution.before'";
const meta = "CASE WHEN json_valid(q.metadata) THEN q.metadata ELSE '{}' END";
const entry = "CASE WHEN h.type='object' THEN h.value ELSE '{}' END";
const snapshot = `json_object('id',s.id,'questionId',s.question_id,
  'createdAt',s.created_at,'solution',${source})`;

export const archived = `EXISTS (SELECT 1 FROM json_each(${meta},'$.solutionHistory') h
  WHERE h.type='object' AND ${matches(entry, snapshot)})`;

export function archiveStatement(prefix: string, guard: string, stored: string) {
  return `${prefix} UPDATE questions AS q SET metadata=json_insert(
      json_insert(q.metadata,'$.solutionHistory',json('[]')),'$.solutionHistory[#]',${snapshot})
    FROM input i,question_solutions s WHERE s.question_id=q.id AND ${guard} AND ${stored}
    AND json_valid(q.metadata) AND json_type(${meta})='object'
    AND coalesce(json_type(${meta},'$.solutionHistory'),'array')='array'
    AND NOT ${archived};`;
}
