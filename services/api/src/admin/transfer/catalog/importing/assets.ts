import { type Context, invalid, now, type Row } from "../../../../runtime";

import { inspect } from "../../../media/inspect";
import { catalogKey } from "../../../media/keys";
import { archivePath, type Entries } from "../../archive";
import type { Registry } from "./registry";

export async function prepareAsset(
  registry: Registry,
  ctx: Context,
  files: Entries,
  row: Row,
) {
  const path = archivePath(row.path);
  const key = catalogKey(row.key ?? path);
  const raw = files.get(path);

  if (!raw) {
    invalid("Arquivo de mídia ausente.");
  }

  const info = inspect(raw);
  const suffix = key.split(".").at(-1);

  if (suffix !== info.ext && !(suffix === "jpeg" && info.ext === "jpg")) {
    invalid("Formato de mídia incompatível.");
  }

  const { id, exists } = await registry.id("assets", "key", key);

  if (exists) {
    return null;
  }

  const record = {
    id,
    key,
    mime: info.mime,
    bucket: ctx.env.R2_BUCKET ?? "atlas-assets",
    bytes: raw.length,
    sourcePath: row.sourcePath ?? null,
    alt: row.alt ?? "",
    caption: row.caption ?? null,
    credit: row.credit ?? null,
    width: info.width ?? null,
    height: info.height ?? null,
    createdAt: now(),
  };

  return { record, key, bytes: raw, mime: info.mime };
}
