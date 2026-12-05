import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { basename, resolve } from "node:path";

const guide = "docs/agents";
const leaf = /^\s*[-*] \[([^\]]+)\]\(([^)]+)\)\s+—\s+\S/gmu;

export function inventory() {
  const files = execFileSync("git", [
    "ls-files",
    "--cached",
    "--others",
    "--exclude-standard",
    "-z",
    "--",
    ".github",
    "scripts",
    "services",
    "tests",
  ])
    .toString()
    .split("\0")
    .filter((file) => file && existsSync(file));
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
  }

  for (const file of pending) {
    issues.push(`Falta descrever ${file} no mapa para agentes.`);
  }

  return issues;
}
