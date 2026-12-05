import { readdirSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";

const manifests = new Set([
  "package.json",
  "bun.lock",
  "playwright.config.ts",
  "tsconfig.json",
]);
const ignored = new Set(["node_modules", "test-results", "playwright-report"]);

export function inspect(directory: string, root: string): string[] {
  const path = relative(root, directory);
  const entries = readdirSync(directory, { withFileTypes: true });
  const folders = entries.filter((e) => e.isDirectory() && !ignored.has(e.name));
  const files = entries.filter((e) => e.isFile()).map((e) => e.name);
  const index =
    path === "services/backend/src"
      ? "lib.rs"
      : path.startsWith("services/backend/src/") ||
          path.startsWith("services/backend/tests")
        ? "mod.rs"
        : "index.ts";
  const implementations = files.filter(
    (f) => f !== index && !(path === "tests" && manifests.has(f)),
  );
  const issues: string[] = [];

  if (!files.includes(index)) {
    issues.push(`falta ${index}`);
  }
  if (folders.length && implementations.length) {
    issues.push("agrupador contém arquivos além do índice");
  }
  if (!folders.length && (implementations.length < 1 || implementations.length > 4)) {
    issues.push("a folha deve conter de um a quatro arquivos além do índice");
  }

  for (const file of implementations) {
    const name = basename(file, extname(file)).replace(/\.(spec|test)$/, "");
    if (!/^[a-z]+$/.test(name)) {
      issues.push(`nome de arquivo inválido: ${file}`);
    }
  }

  for (const folder of folders) {
    if (!/^[a-z]+$/.test(folder.name)) {
      issues.push(`nome de diretório inválido: ${folder.name}`);
    }
  }

  return [
    ...issues.map((issue) => `${path} — ${issue}`),
    ...folders.flatMap((folder) => inspect(join(directory, folder.name), root)),
  ];
}
