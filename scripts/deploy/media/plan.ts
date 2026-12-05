import { randomUUID } from "node:crypto";
import type { Row } from "../content/schema";
import { batches } from "../revisions";
import type { Wrangler } from "../runtime";
import type { Media } from "./catalog";

type Target = {
  key: string;
  location: string | null;
  epoch: string | null;
  bytes: number | null;
  mime: string | null;
};
export type Staged = {
  key: string;
  location: string;
  epoch: string | null;
  record: Row;
};

export function planMedia(db: Pick<Wrangler, "query">, media: Media, records: Row[]) {
  const version = media.assets.length ? catalogVersion(db) : null;
  const selected = batches(
    media.assets.map(({ key }) => key),
    (group) => `SELECT j.value AS key,coalesce(a.object_key,a.key) AS location,
      a.bytes,a.mime,
      (SELECT location FROM asset_generations WHERE key=j.value
        ORDER BY sequence DESC LIMIT 1) AS epoch
      FROM json_each(${group}) j LEFT JOIN assets a ON a.key=j.value;`,
  ).flatMap((sql) => db.query(sql) as Target[]);
  const targets = new Map(selected.map((row) => [row.key, row]));
  const rows = new Map(records.map((row) => [row.key, row]));
  const staged: Staged[] = [];

  const assets = media.assets.map((asset) => {
    const target = targets.get(asset.key);
    const record = rows.get(asset.key);

    if (!target || !record) {
      throw new Error(`Cadastro de mídia incompleto: ${asset.key}`);
    }

    if (target.location !== null) {
      if (target.bytes && target.bytes !== asset.bytes) {
        throw new Error(`O tamanho cadastrado da mídia diverge: ${asset.key}`);
      }

      if (target.mime?.trim().toLowerCase() !== asset.mime.trim().toLowerCase()) {
        throw new Error(`O tipo cadastrado da mídia diverge: ${asset.key}`);
      }

      return { ...asset, location: target.location, published: true };
    }

    const location = `@atlas/upload/${randomUUID()}`;
    staged.push({ key: asset.key, epoch: target.epoch, location, record });

    return { ...asset, location, published: false };
  });

  return { media: { ...media, assets }, staged, version };
}

function catalogVersion(db: Pick<Wrangler, "query">) {
  const version = db.query("SELECT version FROM asset_catalog_revision WHERE id=1;")[0]
    ?.version;

  if (typeof version !== "number" || !Number.isSafeInteger(version) || version < 0) {
    throw new Error("Não foi possível conferir a versão do catálogo de mídias.");
  }

  return version;
}
