import type { Client } from "../fixtures";

export const placements = [
  [true, false],
  [false, true],
] as const;

export async function flag(
  client: Client,
  id: string,
  legacy: boolean,
  verified: boolean,
) {
  await client.env.DB.prepare(`UPDATE questions SET metadata=json_set(metadata,
    '$.keyDisputed',json(?),'$.transcription.keyDisputed',json(?)) WHERE id=?`)
    .bind(JSON.stringify(legacy), JSON.stringify(verified), id)
    .run();
}
