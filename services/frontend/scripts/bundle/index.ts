import { rm } from "node:fs/promises";
import { writeNotices } from "../notices";
import { compile, stylesheets } from "./compile";
import { browserModules } from "./graph";
import { trackModules } from "./outputs";
import { deferredFormatting } from "./rendering";

const client = "src/application/client/index.ts";
const lasting = "  Cache-Control: public, max-age=86400, stale-while-revalidate=604800";

export async function bundles() {
  await Promise.all(
    ["dist/app.js", "dist/app.css"].map((file) => rm(file, { force: true })),
  );
  const styles = await stylesheets();
  const app = await compile(client, "dist", "modules/app-[hash].[ext]", {
    plugins: [deferredFormatting],
    splitting: true,
  });
  const { pages, reader } = browserModules(app.metafile, client);
  const clean = await trackModules(app.outputs);

  const viewer = await compile(
    "src/application/documentation/viewer/index.ts",
    "dist/api/docs",
    "viewer.js",
  );
  const offline = await compile(
    "src/features/notebook/worker/index.ts",
    "dist",
    "sw.js",
    {
      define: {
        ATLAS_READER_MODULES: JSON.stringify(reader),
        ATLAS_READER_STYLES: JSON.stringify(styles.reader),
      },
    },
  );
  const server = await compile("src/index.ts", "build", "index.[ext]", {
    conditions: ["worker", "workerd", "browser"],
    define: {
      ATLAS_PAGE_MODULES: JSON.stringify(pages),
      ATLAS_STYLE_SHEETS: JSON.stringify(styles.files),
    },
  });

  await Bun.write(
    "dist/_headers",
    [
      "/modules/*",
      "  Cache-Control: public, max-age=31536000, immutable",
      "/styles/*",
      "  Cache-Control: public, max-age=31536000, immutable",
      ...["/fonts/*", "/brand/*", "/math/*", "/favicon.svg"].flatMap((path) => [
        path,
        lasting,
      ]),
      "/*.txt",
      "  Content-Type: text/plain; charset=utf-8",
      "",
    ].join("\n"),
  );
  await writeNotices([app, viewer, offline, server]);
  await clean();
}
