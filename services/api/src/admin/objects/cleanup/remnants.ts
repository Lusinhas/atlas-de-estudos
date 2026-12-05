import { type Environment, rows } from "../../../runtime";
import { retryAfter } from "../uploads";
import { limit, settle } from "./schedule";

const canonicalFence = Number.MAX_SAFE_INTEGER;

interface Retired {
  sequence: number;
  retired: string;
}

export async function cleanRetired(env: Environment, id: string) {
  const pending = await rows<Retired>(
    env.DB,
    `
    SELECT sequence,retired FROM asset_generations
    WHERE asset_id=? AND retired IS NOT NULL AND cleanup_at<>?
    ORDER BY sequence LIMIT ?`,
    id,
    canonicalFence,
    limit,
  );

  for (const record of pending) {
    await clean(env, record).catch(deferCleanup);
  }

  return pending.length;
}

export function deferCleanup() {
  console.error("A limpeza da mídia será retomada pela reconciliação.");
}

export function removedAsset(db: D1Database, id: string) {
  return db
    .prepare("SELECT 1 FROM asset_generations WHERE asset_id=? LIMIT 1")
    .bind(id)
    .first();
}

export async function sweepRetired(env: Environment, now: number) {
  const { results } = await env.DB.prepare(`UPDATE asset_generations
    SET cleanup_at=? WHERE sequence IN (
      SELECT sequence FROM asset_generations WHERE retired IS NOT NULL AND cleanup_at<=?
      ORDER BY cleanup_at,sequence LIMIT ?
    ) RETURNING sequence,retired`)
    .bind(now + retryAfter, now, limit)
    .all<Retired>();

  return settle(results.map((record) => clean(env, record)));
}

async function clean(env: Environment, record: Retired) {
  const { sequence, retired } = record;
  const claim = await env.DB.prepare(`UPDATE asset_generations SET cleaners=cleaners+1
    WHERE sequence=?1 AND retired=?2 AND cleanup_at<>?3 AND NOT EXISTS (
      SELECT 1 FROM assets WHERE object_key=?2 OR (key=?2 AND object_key IS NULL)
    ) RETURNING sequence`)
    .bind(sequence, retired, canonicalFence)
    .first();

  if (!claim) {
    return;
  }

  let done = 0;

  try {
    await env.R2.delete(retired);
    done = 1;
  } finally {
    await env.DB.prepare(`UPDATE asset_generations SET cleaners=cleaners-1,
      retired=CASE WHEN ?1 AND (retired<>key OR (cleaners=1 AND cleanup_uncertain=0))
        THEN NULL ELSE retired END,
      cleanup_at=CASE WHEN ?1 AND retired=key AND (cleaners>1 OR cleanup_uncertain=1)
        THEN ?3 ELSE cleanup_at END,
      cleanup_uncertain=CASE WHEN NOT ?1 AND retired=key THEN 1 ELSE cleanup_uncertain END
      WHERE sequence=?2 AND cleaners>0`)
      .bind(done, sequence, canonicalFence)
      .run();
  }
}
