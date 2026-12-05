import { dirname, join } from "node:path";

export async function copySwagger() {
  const root = dirname(Bun.resolveSync("swagger-ui-dist/package.json", process.cwd()));
  const { version } = await Bun.file(join(root, "package.json")).json();
  const bundle = Bun.file(join(root, "swagger-ui-bundle.js"));
  const digest = new Bun.CryptoHasher("sha256")
    .update(await bundle.arrayBuffer())
    .digest("hex");
  const notices = await Bun.file("licenses/swagger.txt").text();

  if (
    !notices.startsWith(
      `swagger-ui-dist@${version}\nSHA-256 swagger-ui-bundle.js: ${digest}\n`,
    )
  ) {
    throw new Error(
      "Atualize os avisos das bibliotecas incorporadas ao novo Swagger UI.",
    );
  }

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
