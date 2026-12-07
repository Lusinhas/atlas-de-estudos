import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";
import { projectFiles } from "../origin/repository";

const guide = "docs/agents";
const leaf = /^\s*[-*] \[([^\]]+)\]\(([^)]+)\)\s+—\s+\S/gmu;
const link = /\]\((\.\.?\/[^)#\s]+)(?:#[^)\s]*)?\)/gu;

export function inventory() {
  const files = projectFiles(".github", "scripts", "services", "tests");
  const pending = new Set(files.map((file) => resolve(file)));
  const issues: string[] = [];

  for (const name of readdirSync(guide).filter((item) => item.endsWith(".md"))) {
    const page = readFileSync(resolve(guide, name), "utf8");
    for (const [, label, target] of page.matchAll(leaf)) {
      const file = resolve(guide, target);

      if (basename(file) !== label || !pending.delete(file)) {
        issues.push(`${guide}/${name} precisa conferir a entrada ${target}.`);
      }
    }

    issues.push(...brokenLinks(name, page));
  }

  for (const file of pending) {
    issues.push(`Falta descrever ${file} no mapa para agentes.`);
  }

  return issues;
}

function brokenLinks(name: string, page: string) {
  return [...page.matchAll(link)]
    .map(([, target]) => target)
    .filter((target) => !existsSync(resolve(guide, target)))
    .map((target) => `${guide}/${name} aponta para ${target}, que não existe.`);
}
