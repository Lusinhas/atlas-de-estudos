import { readdirSync } from "node:fs";
import { basename, extname, join, relative } from "node:path";

const ignored = new Set(["node_modules", "test-results", "playwright-report"]);

export function inspect(directory: string, root: string): string[] {
  const path = relative(root, directory);
  const entries = readdirSync(directory, { withFileTypes: true });
  const folders = entries.filter((e) => e.isDirectory() && !ignored.has(e.name));
  const files = entries.filter((e) => e.isFile()).map((e) => e.name);
  const index = moduleIndex(path);
  const implementations = index
    ? files.filter((file) => file !== index)
    : files.filter(isSuiteSource);
  const issues = layout(index, files, implementations.length, folders.length);

  for (const file of implementations) {
    const name = basename(file, extname(file)).replace(
      /\.(d|server|client|spec|test)$/,
      "",
    );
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

function isSuiteSource(file: string) {
  return /\.[cm]?[jt]sx?$/.test(file) && file !== "playwright.config.ts";
}

function moduleIndex(path: string) {
  if (path === "tests" || path.startsWith("tests/")) {
    return undefined;
  }
  if (path === "services/backend/src") {
    return "lib.rs";
  }
  if (path.startsWith("services/backend/")) {
    return "mod.rs";
  }

  return "index.ts";
}

function layout(
  index: string | undefined,
  files: string[],
  implementations: number,
  folders: number,
) {
  if (!index) {
    return implementations > 4 ? ["a pasta da suíte excede quatro arquivos"] : [];
  }

  const issues: string[] = [];

  if (!files.includes(index)) {
    issues.push(`falta ${index}`);
  }
  if (folders && implementations) {
    issues.push("agrupador contém arquivos além do índice");
  }
  if (!folders && (implementations < 1 || implementations > 4)) {
    issues.push("a folha deve conter de um a quatro arquivos além do índice");
  }

  return issues;
}
