import { writeNotices } from "../notices";
import { compile, stylesheets } from "./compile";
import { browserModules } from "./graph";
import { trackModules } from "./outputs";
import { deferredFormatting } from "./rendering";

export async function bundles() {
  const styles = await stylesheets();
  const client = await compile("src/application/client/index.ts", "dist", "app.[ext]", {
    plugins: [deferredFormatting],
    splitting: true,
  });
  const { pages, reader } = browserModules(client.metafile);
  const clean = await trackModules(client.outputs);

  const viewer = await compile(
    "src/application/documentation/viewer.ts",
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
      "/*.txt",
      "  Content-Type: text/plain; charset=utf-8",
      "",
    ].join("\n"),
  );
  await writeNotices([client, viewer, offline, server]);
  await clean();
}
