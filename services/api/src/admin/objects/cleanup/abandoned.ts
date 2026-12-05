import type { Environment } from "../../../runtime";
import { rescanAfter, retryAfter } from "../uploads";
import { limit, settle } from "./schedule";

export async function sweepUploads(env: Environment, now: number) {
  const { results } = await env.DB.prepare(`UPDATE asset_uploads
    SET abandoned=CASE WHEN abandoned=0 THEN 1 ELSE abandoned END,next_check_at=?1
    WHERE location IN (
      SELECT pending.location FROM asset_uploads pending
      WHERE next_check_at<=?2 AND NOT EXISTS (
        SELECT 1 FROM assets WHERE object_key=pending.location
      ) ORDER BY next_check_at,pending.location LIMIT ?3
    ) RETURNING location,abandoned`)
    .bind(now + retryAfter, now, limit)
    .all<{ location: string; abandoned: number }>();

  return settle(
    results.map(({ location, abandoned }) => clean(env, location, abandoned, now)),
  );
}

async function clean(
  env: Environment,
  location: string,
  abandoned: number,
  now: number,
) {
  await env.R2.delete(location);

  if (abandoned === 2) {
    await env.DB.prepare("DELETE FROM asset_uploads WHERE location=? AND abandoned=2")
      .bind(location)
      .run();
  } else {
    await env.DB.prepare(`UPDATE asset_uploads SET next_check_at=?
      WHERE location=? AND abandoned=1 AND next_check_at=?`)
      .bind(now + rescanAfter, location, now + retryAfter)
      .run();
  }
}
