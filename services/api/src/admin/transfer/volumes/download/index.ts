import type { Context } from "../../../../runtime";
import { type Entries, tar, utf8 } from "../../archive";
import { manifest, revision, stale, tarBytes } from "../planning";
import { mediaFiles } from "./media";
import { records } from "./records";
import { selection } from "./selection";

export async function download(ctx: Context) {
  const part = selection(ctx.query);

  if ((await revision(ctx.env.DB)) !== part.revision) {
    stale();
  }

  const rows = await records(ctx.env.DB, part);
  const header = manifest(part.section, part.number, part.revision);
  const files: Entries = new Map([["manifest.json", utf8.encode(header)]]);
  const blobs = part.section === "assets" ? await mediaFiles(ctx.env, rows, files) : 0;
  const data = utf8.encode(`[${rows.join(",")}]`);

  if (
    tarBytes(header, data.length, blobs) !== part.bytes ||
    (await revision(ctx.env.DB)) !== part.revision
  ) {
    stale();
  }

  files.set(`content/${part.section}.json`, data);
  const filename = `atlas-${String(part.number).padStart(5, "0")}-${part.section}.tar.gz`;

  return new Response(tar(files), {
    headers: {
      "content-type": "application/gzip",
      "content-disposition": `attachment; filename="${filename}"`,
      "cache-control": "private, no-store",
    },
  });
}
