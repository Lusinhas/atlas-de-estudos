export const retryAfter = 5 * 60_000;
export const rescanAfter = 24 * 60 * 60_000;

export interface StagedUpload {
  key: string;
  location: string;
}

export function reserveUploads(db: D1Database, items: StagedUpload[]) {
  const schedule = Date.now() + 30 * 60_000;

  return db
    .prepare(`INSERT INTO asset_uploads(location,key,next_check_at)
    SELECT value->>'location',value->>'key',? FROM json_each(?)`)
    .bind(schedule, JSON.stringify(items))
    .run();
}

export function releaseUploads(db: D1Database, locations: string) {
  return db
    .prepare(`DELETE FROM asset_uploads
    WHERE location IN (SELECT value FROM json_each(?)) AND abandoned=0`)
    .bind(locations);
}

export async function abandonUploads(
  db: D1Database,
  locations: string,
  uncertain: string | null,
) {
  try {
    await db
      .prepare(`UPDATE asset_uploads
      SET abandoned=CASE WHEN location IS ? THEN 1 ELSE 2 END,next_check_at=?
      WHERE location IN (SELECT value FROM json_each(?))`)
      .bind(uncertain, Date.now(), locations)
      .run();
  } catch {
    console.error("A reconciliação retomará a publicação de mídias interrompida.");
  }
}
