import { type Row, rows } from "../../runtime";

interface Generation {
  key: string;
  epoch: string | null;
  location: string;
  registered: number;
}

export const epoch = (key: string) => `(SELECT location FROM asset_generations
  WHERE key=${key} ORDER BY sequence DESC LIMIT 1)`;

export const currentGeneration = `${epoch("json_extract(j.value,'$.key')")}
  IS json_extract(j.value,'$.epoch')`;

export async function generations(db: D1Database, keys: string[]) {
  const selected = await rows<Generation>(
    db,
    `
    SELECT k.value AS key,${epoch("k.value")} AS epoch,a.id IS NOT NULL AS registered,
      CASE WHEN a.id IS NOT NULL THEN coalesce(a.object_key,k.value)
        ELSE coalesce(${epoch("k.value")},k.value) END AS location
    FROM json_each(?) k LEFT JOIN assets a ON a.key=k.value
  `,
    JSON.stringify([...new Set(keys)]),
  );

  return new Map(selected.map((generation) => [generation.key, generation]));
}

export function withGeneration(row: Row, generation: Generation) {
  return {
    ...row,
    epoch: generation.epoch,
    objectKey: generation.location === generation.key ? null : generation.location,
  };
}
