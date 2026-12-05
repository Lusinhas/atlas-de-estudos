import { readdirSync } from "node:fs";
import { basename, resolve } from "node:path";

const source = /\.(?:rs|ts|tsx|css|sql)$/;
const indexes = /^(?:index\.(?:ts|tsx)|lib\.rs|mod\.rs)$/;
const named = /^[a-z]+(?:\.(?:test|spec))?\.(?:rs|ts|tsx|css)$/;

export function layout(path: string, issues: string[], tests = false) {
  const entries = readdirSync(path, { withFileTypes: true });
  const directories = entries.filter((entry) => entry.isDirectory());
  const modules = entries.filter((entry) => entry.isFile() && source.test(entry.name));
  const code = modules.filter((entry) => !indexes.test(entry.name));

  if (!tests && !modules.some((entry) => indexes.test(entry.name))) {
    issues.push(`${path} precisa de uma entrada de módulo.`);
  }

  if (code.length > 4 || (!tests && code.length && directories.length)) {
    issues.push(`${path} precisa agrupar seus módulos por responsabilidade.`);
  }

  for (const module of code) {
    if (!named.test(module.name)) {
      issues.push(`${path}/${module.name} precisa de um nome inglês de uma palavra.`);
    }
  }

  for (const directory of directories) {
    if (!/^[a-z]+$/.test(basename(directory.name))) {
      issues.push(`${path}/${directory.name} precisa de um nome de uma palavra.`);
    }

    layout(resolve(path, directory.name), issues, tests);
  }
}
