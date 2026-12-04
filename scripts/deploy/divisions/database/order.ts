import { literal } from "../../database/sql/value";
import type { Division } from "../catalog";

export function membership(division: Division) {
  const [first, second] = division.parts;
  const parent = literal(first.id);
  const child = literal(second.id);
  const valid = `SELECT 1 FROM lessons p JOIN lessons c ON c.module_id=p.module_id
    JOIN modules m ON m.id=p.module_id JOIN courses k ON k.id=m.course_id
    WHERE p.id=${parent} AND p.source_key=${literal(first.sourceKey)}
      AND c.id=${child} AND c.source_key=${literal(second.sourceKey)}
      AND p.slug=${literal(first.slug)} AND c.slug=${literal(second.slug)}
      AND k.slug=${literal(division.course)}`;

  return [
    `INSERT INTO course_lessons(course_id,lesson_id,position)
      SELECT course_id,${child},position FROM course_lessons
      WHERE lesson_id=${parent} AND EXISTS (${valid})
      ON CONFLICT(course_id,lesson_id) DO NOTHING;`,
    order("lessons", "module_id", "id", parent, child, valid),
    order("course_lessons", "course_id", "lesson_id", parent, child, valid),
    readingOrder(first.sourceKey, second.sourceKey, valid),
  ];
}

function order(
  table: string,
  group: string,
  key: string,
  parent: string,
  child: string,
  valid: string,
) {
  return `WITH pending AS MATERIALIZED (
      SELECT a.${group} AS scope,a.position FROM ${table} a
      JOIN ${table} b ON b.${group}=a.${group} AND b.position=a.position
      WHERE a.${key}=${parent} AND b.${key}=${child} AND EXISTS (${valid})
    ), tail AS MATERIALIZED (
      SELECT t.${group} AS scope,t.${key} AS id,t.position,
        row_number() OVER (PARTITION BY t.${group} ORDER BY t.position,
          CASE WHEN t.${key}=${child} THEN ${parent} ELSE t.${key} END,
          t.${key}=${child}) AS n
      FROM ${table} t JOIN pending p ON t.${group}=p.scope
      WHERE t.position>p.position OR (t.position=p.position
        AND (t.${key}>=${parent} OR t.${key}=${child}))
    ), placed AS MATERIALIZED (
      SELECT scope,id,n+max(position-n) OVER (
        PARTITION BY scope ORDER BY n ROWS UNBOUNDED PRECEDING) AS pos FROM tail
    )
    UPDATE ${table} AS t SET position=p.pos FROM placed p
    WHERE t.${group}=p.scope AND t.${key}=p.id AND t.position<>p.pos;`;
}

function readingOrder(parent: string, child: string, valid: string) {
  const first = literal(parent);
  const second = literal(child);
  const list = "CASE WHEN json_valid(o.lessons) THEN o.lessons ELSE '[]' END";

  return `UPDATE course_study_orders AS o SET lessons=(
      SELECT json_group_array(value) FROM (
        SELECT j.value,j.key,0 AS extra FROM json_each(${list}) j
        UNION ALL SELECT ${second},min(j.key),1 FROM json_each(${list}) j
          WHERE j.value=${first}
        ORDER BY key,extra))
    WHERE EXISTS (${valid}) AND json_type(${list})='array'
      AND EXISTS (SELECT 1 FROM json_each(${list}) WHERE value=${first})
      AND NOT EXISTS (SELECT 1 FROM json_each(${list}) WHERE value=${second});`;
}
