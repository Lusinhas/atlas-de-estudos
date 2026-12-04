import type { Change } from "../changes";

export function contentUpdate(db: D1Database, changes: string) {
  return db
    .prepare(`
    WITH edits AS MATERIALIZED (SELECT value->>'$.key' AS key,
      value->'$.blocks' AS blocks,value->'$.text' AS patch FROM json_each(?))
    UPDATE lessons SET content=(SELECT json_group_array(json(
      CASE WHEN piece.type='integer' THEN
        json_extract(lessons.content,'$['||piece.value||']') ELSE piece.value END
      ) ORDER BY piece.key) FROM json_each(edits.blocks) piece),
      search_text=CAST(coalesce(substr(CAST(search_text AS BLOB),1,patch->>0),'')
        || (patch->>1) ||
        coalesce(substr(CAST(search_text AS BLOB),-(patch->>2),patch->>2),'')
        AS TEXT)
    FROM edits WHERE lessons.source_key=edits.key`)
    .bind(changes);
}

export function layoutUpdate(db: D1Database, changes: Change[]) {
  const layouts = changes.flatMap(({ key, layout }) =>
    layout ? [{ key, layout }] : [],
  );

  if (!layouts.length) {
    return [];
  }

  return [
    db
      .prepare(`
    WITH layouts AS MATERIALIZED (SELECT value->>'$.key' AS key,
      value->'$.layout' AS layout FROM json_each(?))
    UPDATE lesson_studies SET document=json_set(document,'$.layout',json(layout))
    FROM layouts WHERE lesson_studies.source_key=layouts.key`)
      .bind(JSON.stringify(layouts)),
  ];
}
