import { type Environment, Failure, type Row, rows } from "../../../../runtime";
import type { Entries } from "../../archive";

export async function exportAssets(
  env: Environment,
  files: Entries,
  reserve: (bytes: number) => void,
) {
  const source = await rows<{ key: string; bytes: number; location: string }>(
    env.DB,
    `
      SELECT key,bytes,source_path AS sourcePath,mime,alt,caption,credit,
        coalesce(object_key,key) AS location FROM assets
    `,
  );
  const entries: Row[] = [];

  for (const { location, ...row } of source) {
    reserve(row.bytes);
    const stored = await env.R2.get(location);

    if (!stored) {
      throw new Failure(409, "MISSING_ASSET", "Arquivo ausente no acervo.");
    }

    const extension = row.key.split(".").at(-1);
    const path = `assets/${entries.length}.${extension}`;

    files.set(path, new Uint8Array(await stored.arrayBuffer()));
    entries.push({ ...row, path });
  }

  return entries;
}
