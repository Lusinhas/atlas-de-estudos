import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const source = /\.(?:rs|ts|tsx|css|sql)$/;
const indexes = /^(?:index\.(?:ts|tsx)|lib\.rs|mod\.rs)$/;
const named = /^[a-z]+(?:\.(?:test|spec))?\.(?:rs|ts|tsx|css)$/;

export function suiteDirectories(files: string[]) {
  const siblings = new Set<string>();

  for (const file of files) {
    const [root, directory, child] = file.split("/", 3);

    if (root === "tests" && child && directory !== "suites") {
      siblings.add(`tests/${directory}/`);
    }
  }

  return Array.from(siblings, (path) => `Mova ${path} para dentro de tests/suites/.`);
}

export function scriptDirectories(files: string[]) {
  return files
    .filter(
      (path) =>
        path.startsWith("scripts/") &&
        !path.startsWith("scripts/src/") &&
        /\.(?:[cm]?[jt]sx?|sh|rs|css|sql)$/.test(path),
    )
    .map((path) => `Mova ${path} para dentro de scripts/src/.`);
}

export function layout(
  path: string,
  issues: string[],
  needsIndex: (path: string) => boolean = () => true,
  depth = 0,
): boolean {
  const entries = readdirSync(path, { withFileTypes: true });
  const modules = entries.filter((entry) => entry.isFile() && source.test(entry.name));
  const code = modules.filter((entry) => !indexes.test(entry.name));
  const children = entries.filter(
    (entry) =>
      entry.isDirectory() &&
      layout(resolve(path, entry.name), issues, needsIndex, depth + 1),
  );

  if (!modules.length && !children.length) {
    return false;
  }

  if (depth === 3 && children.length) {
    issues.push(`${path} ultrapassa três níveis com módulos nos subdiretórios.`);
  }

  if (needsIndex(path) && !modules.some((entry) => indexes.test(entry.name))) {
    issues.push(`${path} precisa de uma entrada de módulo.`);
  }

  if (code.length > 4 || (code.length && children.length)) {
    issues.push(`${path} precisa agrupar seus módulos por responsabilidade.`);
  }

  for (const module of code) {
    if (!named.test(module.name)) {
      issues.push(`${path}/${module.name} precisa de um nome inglês de uma palavra.`);
    }
  }

  for (const directory of children) {
    if (!/^[a-z]+$/.test(directory.name)) {
      issues.push(`${path}/${directory.name} precisa de um nome de uma palavra.`);
    }
  }

  return true;
}
