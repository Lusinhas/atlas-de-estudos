import { batches } from "../revisions";
import type { Staged } from "./plan";

const epoch = `(SELECT location FROM asset_generations WHERE key=j.value->>'key'
  ORDER BY sequence DESC LIMIT 1)`;

export function reservations(staged: Staged[]) {
  const check = Date.now() + 24 * 60 * 60_000;

  return batches(
    staged.map(({ key, location }) => ({ key, location })),
    (group) => `INSERT INTO asset_uploads(location,key,next_check_at)
      SELECT value->>'location',value->>'key',${check} FROM json_each(${group});`,
  );
}

export function abandonMedia(staged: Staged[], uncertain: ReadonlySet<string>) {
  const cutoff = Date.now();

  return batches(
    staged.map(({ location }) => [location, uncertain.has(location) ? 1 : 2]),
    (
      group,
    ) => `UPDATE asset_uploads AS a SET abandoned=j.value->>1,next_check_at=${cutoff}
      FROM json_each(${group}) j WHERE a.location=j.value->>0 AND a.abandoned=0;`,
  );
}

export function registerMedia(staged: Staged[]) {
  const first = staged[0];

  if (!first) {
    return [];
  }

  const fields = Object.keys(first.record);
  const known = `EXISTS (SELECT 1 FROM asset_uploads
    WHERE location=j.value->>'location' AND key=j.value->>'key' AND abandoned=0)
    AND ${epoch} IS j.value->>'epoch'`;
  const values = fields.map((field) => {
    const value = `j.value->>'$.record.${field}'`;

    return field === "id" ? `CASE WHEN ${known} THEN ${value} END` : value;
  });

  return batches(
    staged,
    (group) => `INSERT INTO assets(${fields.join(",")},object_key)
    SELECT ${values.join(",")},j.value->>'location' FROM json_each(${group}) j;
    DELETE FROM asset_uploads WHERE abandoned=0 AND location IN (
      SELECT value->>'location' FROM json_each(${group}));`,
  );
}

export function publishedMedia(version: number | null) {
  return version === null
    ? []
    : [
        `SELECT json_extract('{}','Mídia mudou durante a publicação.')
    WHERE (SELECT version FROM asset_catalog_revision WHERE id=1) IS NOT ${version};`,
      ];
}
