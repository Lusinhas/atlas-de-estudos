import { cp, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";

export async function assets() {
  await mkdir("dist", { recursive: true });
  await cp("public", "dist", { recursive: true });
  const katex = dirname(
    Bun.resolveSync("katex/package.json", resolve("../../packages/view")),
  );
  await cp(resolve(katex, "dist/fonts"), "dist/math/fonts", { recursive: true });
  await cp(resolve(katex, "dist/katex.min.css"), "dist/math/katex.min.css");
}
