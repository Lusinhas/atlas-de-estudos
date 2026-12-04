import { type Environment, Failure, rows } from "../../../../runtime";
import type { Entries } from "../../archive";
import { padded } from "../planning/limits";

interface Asset {
  path: string;
  key: string;
  bytes: number;
}

export async function mediaFiles(env: Environment, records: string[], files: Entries) {
  const assets: Asset[] = records.map((row) => JSON.parse(row));

  const found = await rows<{ key: string; location: string }>(
    env.DB,
    `SELECT key,coalesce(object_key,key) AS location FROM assets
      WHERE key IN(SELECT value FROM json_each(?))`,
    JSON.stringify(assets.map((asset) => asset.key)),
  );
  const locations = new Map(found.map((item) => [item.key, item.location]));

  for (let start = 0; start < assets.length; start += 4) {
    const batch = await Promise.all(
      assets.slice(start, start + 4).map(async (asset) => {
        const location = locations.get(asset.key);
        const stored = location ? await env.R2.get(location) : null;

        if (!stored || stored.size !== asset.bytes) {
          await stored?.body.cancel();
          throw new Failure(
            409,
            "EXPORT_ASSET",
            `Arquivo ausente ou alterado: ${asset.key}`,
          );
        }

        return { path: asset.path, data: new Uint8Array(await stored.arrayBuffer()) };
      }),
    );

    for (const { path, data } of batch) {
      files.set(path, data);
    }
  }

  return assets.reduce((sum, asset) => sum + padded(asset.bytes), 0);
}
