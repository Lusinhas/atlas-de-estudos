import { cp } from "node:fs/promises";
import { dirname, join } from "node:path";

export async function copyMath() {
  const root = dirname(Bun.resolveSync("katex/package.json", process.cwd()));
  await cp(join(root, "dist/fonts"), "dist/math/fonts", { recursive: true });
  await cp(join(root, "dist/katex.min.css"), "dist/math/katex.min.css");
}
