import { dirname, join } from "node:path";

export async function copySwagger() {
  const root = dirname(Bun.resolveSync("swagger-ui-dist/package.json", process.cwd()));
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
}
