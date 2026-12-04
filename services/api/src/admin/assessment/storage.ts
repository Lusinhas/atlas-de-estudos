import { type Assessment, assessmentQuestion } from "@atlas/db";
import { type Context, Failure, first, invalid, missing } from "../../runtime";
import { audit } from "../session";

export async function current(db: D1Database, id: string) {
  const row = await first<{ items: string | null }>(
    db,
    `SELECT s.document->'$.assessment' AS items FROM lessons l
    LEFT JOIN lesson_studies s ON s.source_key=l.source_key WHERE l.id=?`,
    id,
  );

  if (!row) {
    missing();
  }

  return row.items;
}

export async function save(
  ctx: Context,
  user: string,
  id: string,
  version: string,
  items: Assessment,
) {
  const db = ctx.env.DB;
  const keys = items.flatMap((item) => ("sourceKey" in item ? [item.sourceKey] : []));
  const absent = await first(
    db,
    `SELECT value FROM json_each(?) requested
    WHERE NOT EXISTS(SELECT 1 FROM questions q WHERE q.source_key=requested.value
    AND ${assessmentQuestion("q")}) LIMIT 1`,
    JSON.stringify(keys),
  );

  if (absent) {
    invalid("Inclua questões objetivas com alternativas e gabarito válidos.");
  }

  const field = JSON.stringify(items);
  const guard = db
    .prepare(`UPDATE export_revision SET version=CASE
    WHEN generation||'-'||version=? THEN version END WHERE id=1`)
    .bind(version);
  const key = db
    .prepare(`UPDATE lessons SET source_key='editorial--'||id
    WHERE id=? AND source_key IS NULL`)
    .bind(id);

  try {
    await db.batch([
      guard,
      key,
      upsert(db, id, field),
      audit(ctx, user, "update", "assessment", id),
    ]);
  } catch (error) {
    if (String(error).includes("export_revision.version")) {
      throw new Failure(
        409,
        "ASSESSMENT_CHANGED",
        "O acervo mudou. Reabra a aferição.",
      );
    }

    throw error;
  }
}

function upsert(db: D1Database, id: string, field: string) {
  return db
    .prepare(`INSERT INTO lesson_studies (source_key,document)
    SELECT source_key,json_object('unit',null,'concept',null,'guided',null,
      'examples',json('[]'),'assessment',json(?1),'assessmentRevised',json('true'))
    FROM lessons WHERE id=?2
    ON CONFLICT(source_key) DO UPDATE SET document=json_set(lesson_studies.document,
      '$.assessment',json(?1),'$.assessmentRevised',json('true'))`)
    .bind(field, id);
}
