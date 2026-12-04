import { type Environment, rows } from "../../runtime";

interface Retired {
  sequence: number;
  retired: string;
}

export async function cleanRetired(env: Environment, id: string) {
  const pending = await rows<Retired>(
    env.DB,
    `
    SELECT sequence,retired FROM asset_generations
    WHERE asset_id=? AND retired IS NOT NULL ORDER BY sequence`,
    id,
  );

  for (const record of pending) {
    await clean(env, record);
  }

  return pending.length;
}

async function clean(env: Environment, record: Retired) {
  const { sequence, retired } = record;
  const claim = await env.DB.prepare(`UPDATE asset_generations SET cleaners=cleaners+1
    WHERE sequence=? AND retired=? RETURNING sequence`)
    .bind(sequence, retired)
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
      retired=CASE WHEN ? AND (cleaners=1 OR retired<>key) THEN NULL ELSE retired END
      WHERE sequence=? AND cleaners>0`)
      .bind(done, sequence)
      .run();
  }
}
