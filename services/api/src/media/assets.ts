import type { AdminAssetDto } from "@atlas/core";
import { assetUrl } from "@atlas/storage";

import { marks, type Row, rows } from "../runtime";
import { references } from "./references";

export type AssetRow = Omit<AdminAssetDto, "url">;

export const assetFields = `
    id, key, mime, width, height, bytes, alt, caption, credit, blurhash, source_path
    AS sourcePath
  `;

export function presentAsset(row: AssetRow): AdminAssetDto {
  return { ...row, url: assetUrl(row.key) };
}

export async function assets(db: D1Database, ...documents: unknown[]) {
  const keys = references(documents);
  const unique = new Map<string, AssetRow>();

  for (let offset = 0; offset < keys.length; offset += 40) {
    const batch = keys.slice(offset, offset + 40);
    const matches = await selectAssets(db, batch);

    for (const row of matches) {
      unique.set(row.id, row);
    }
  }

  return Array.from(unique.values(), presentAsset);
}

export async function covers(db: D1Database, items: Row[]) {
  const requested = items.map(({ coverAssetId }) => ({ coverAssetId }));
  const available = await assets(db, requested);

  const byId = new Map(available.map((item) => [item.id, item]));

  return items.map(({ coverAssetId, ...item }) => ({
    ...item,
    cover: typeof coverAssetId === "string" ? (byId.get(coverAssetId) ?? null) : null,
  }));
}

function selectAssets(db: D1Database, keys: string[]) {
  const slots = marks(keys);
  const query = `
    SELECT ${assetFields}
    FROM assets
    WHERE id IN (${slots}) OR key IN (${slots})
  `;

  return rows<AssetRow>(db, query, ...keys, ...keys);
}
