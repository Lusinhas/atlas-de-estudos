import { readdirSync } from "node:fs";
import { extname, join } from "node:path";

const excluded = new Set([
  "build",
  "dist",
  "node_modules",
  "playwright-report",
  "target",
  "test-results",
]);
const extensions = new Set([".rs", ".ts", ".tsx", ".mts", ".cts"]);

export function sourceFiles(path: string): string[] {
  const files: string[] = [];

  for (const entry of readdirSync(path, { withFileTypes: true })) {
    const file = join(path, entry.name);

    const ignored = entry.name.startsWith(".") || excluded.has(entry.name);
    if (entry.isDirectory() && !ignored) {
      files.push(...sourceFiles(file));
    } else if (entry.isFile() && extensions.has(extname(file))) {
      files.push(file);
    }
  }

  return files.sort();
}
