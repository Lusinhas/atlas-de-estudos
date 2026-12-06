import { dirname, join } from "node:path";
import { swaggerNotices } from "../swagger";

export async function copySwagger() {
  const root = dirname(Bun.resolveSync("swagger-ui-dist/package.json", process.cwd()));
  const { version } = await Bun.file(join(root, "package.json")).json();
  const bundle = Bun.file(join(root, "swagger-ui-bundle.js"));
  const notices = await swaggerNotices(
    version,
    bundle,
    Bun.file(join(root, "log.bundle-sizes.swagger-ui.txt")),
  );

  const files = {
    "swagger-ui-bundle.js": "swagger-ui-bundle.js",
    "swagger-ui-bundle.js.LICENSE.txt": "swagger-ui-bundle.js.LICENSE.txt",
    "swagger-ui.css": "swagger-ui.css",
    "license.txt": "LICENSE",
    "notice.txt": "NOTICE",
  };

  await Promise.all(
    Object.entries(files).map(([output, source]) =>
      Bun.write(join("dist/api/docs", output), Bun.file(join(root, source))),
    ),
  );
  await Bun.write("dist/api/docs/components.txt", notices);
}
