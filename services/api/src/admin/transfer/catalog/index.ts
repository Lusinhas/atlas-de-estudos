import type { Context } from "../../../runtime";
import { PackageWriter } from "./exporting/exporter";
import { selected } from "./format/manifest";

export async function exporting(ctx: Context) {
  const packageWriter = new PackageWriter(ctx.env);
  const stream = await packageWriter.pack(selected(ctx.query));

  return new Response(stream, {
    headers: {
      "Content-Type": "application/gzip",
      "Content-Disposition": 'attachment; filename="atlas-package.tar.gz"',
    },
  });
}
export { importing } from "./importing/importer";
