import { literal } from "../../database/sql/value";
import { blockMedia } from "../../transcripts/catalog/assets";
import { matches } from "../../transcripts/sql/compare";
import { type Division, fields, type Part, type Snapshot } from "../catalog";

export function lessonStatements(division: Division) {
  const [parent, child] = division.parts;
  const values = division.parts.map((part) => literal(projection(part)));

  return [...division.before, parent].map((previous) => {
    const sql = merge(division.course, previous, parent, child, values);

    if (Buffer.byteLength(sql) > 100_000) {
      throw new Error("Divisão excede o limite de 100 kB do D1: " + parent.sourceKey);
    }

    return sql;
  });
}

function projection(part: Part) {
  return { id: part.id, slug: part.slug, key: part.sourceKey, ...fields(part) };
}

function merge(
  course: string,
  previous: Snapshot,
  parent: Part,
  child: Part,
  values: string[],
) {
  const snapshot = literal({ title: previous.title, content: previous.content });
  const subtitle =
    previous.subtitle === undefined
      ? "1"
      : `l.subtitle IS ${literal(previous.subtitle)}`;
  const kind = previous.kind === undefined ? "1" : `l.kind=${literal(previous.kind)}`;
  const identifiers = [
    ["id", child.id],
    ["source_key", child.sourceKey],
    ["slug", child.slug],
  ].map(([key, value]) => `ch.${key}=${literal(value)}`);
  const fields = [
    "title",
    "subtitle",
    "kind",
    "content",
    "reading_minutes",
    "search_text",
  ];
  const updates = fields.map((key) => `${key}=excluded.${key}`);
  const inputs = fields.map((key) => `part.doc->>'$.${key}'`);
  const content = "CASE WHEN json_valid(l.content) THEN l.content ELSE 'null' END";
  const media = blockMedia(parent.content, child.content);
  const present = [
    ...[...media.keys].map(
      (v) => `EXISTS(SELECT 1 FROM assets WHERE key=${literal(v)})`,
    ),
    ...[...media.ids].map((v) => `EXISTS(SELECT 1 FROM assets WHERE id=${literal(v)})`),
  ];

  return `WITH prior(doc) AS (VALUES (${snapshot})),
    part(doc) AS (VALUES (${values[0]}),(${values[1]}))
    INSERT INTO lessons(id,source_key,slug,module_id,position,published_at,created_at,
      ${fields})
    SELECT part.doc->>'$.id',part.doc->>'$.key',part.doc->>'$.slug',l.module_id,
      l.position,l.published_at,l.created_at,${inputs}
    FROM lessons l JOIN modules m ON m.id=l.module_id
    JOIN courses c ON c.id=m.course_id CROSS JOIN prior CROSS JOIN part
    WHERE l.id=${literal(parent.id)} AND l.source_key=${literal(parent.sourceKey)}
      AND l.slug=${literal(parent.slug)} AND c.slug=${literal(course)}
      AND l.title=prior.doc->>'$.title' AND ${subtitle} AND ${kind}
      AND ${matches(content, "prior.doc->'$.content'")}
      AND ${present.join(" AND ") || "1"}
      AND NOT EXISTS (SELECT 1 FROM lessons ch WHERE (${identifiers.join(" OR ")})
        AND NOT (${identifiers.join(" AND ")} AND ch.module_id=l.module_id))
    ON CONFLICT(id) DO UPDATE SET ${updates}
      WHERE excluded.id=${literal(parent.id)}
        AND ${previous !== parent};`;
}
