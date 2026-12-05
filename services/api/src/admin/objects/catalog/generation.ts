import { type Row, rows } from "../../../runtime";

export interface Generation {
  key: string;
  epoch: string | null;
  location: string | null;
  id: string | null;
}

const epoch = (key: string) => `(SELECT location FROM asset_generations
  WHERE key=${key} ORDER BY sequence DESC LIMIT 1)`;

const field = (name: string) => `json_extract(j.value,'$.${name}')`;
const key = field("key");
const object = field("objectKey");
const previous = field("previousLocation");

export const currentGeneration = `${epoch(key)} IS ${field("epoch")}
  AND (SELECT id FROM assets WHERE key=${key}) IS ${field("previousId")}
  AND (SELECT coalesce(object_key,key) FROM assets WHERE key=${key}) IS ${previous}
  AND NOT EXISTS (SELECT 1 FROM assets WHERE id=${field("id")} AND key<>${key})
  AND (coalesce(${object},${key}) IS ${previous} OR EXISTS (
    SELECT 1 FROM asset_uploads WHERE location=${object} AND key=${key}
      AND abandoned=0))`;

export async function generations(db: D1Database, keys: string[]) {
  const selected = await rows<Generation>(
    db,
    `
    SELECT k.value AS key,${epoch("k.value")} AS epoch,a.id,
      coalesce(a.object_key,a.key) AS location
    FROM json_each(?) k LEFT JOIN assets a ON a.key=k.value
  `,
    JSON.stringify([...new Set(keys)]),
  );

  return new Map(selected.map((generation) => [generation.key, generation]));
}

export function withGeneration(row: Row, generation: Generation, location: string) {
  return {
    ...row,
    epoch: generation.epoch,
    previousId: generation.id,
    previousLocation: generation.location,
    objectKey: location === generation.key ? null : location,
  };
}
