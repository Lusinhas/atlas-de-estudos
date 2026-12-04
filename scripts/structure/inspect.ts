import { readdirSync } from "node:fs";
import { basename, join } from "node:path";

export function inspect(root: string, problems: string[]) {
  const entries = readdirSync(root, { withFileTypes: true });
  const folders = entries.filter((entry) => entry.isDirectory());
  const files = entries.filter((entry) => entry.isFile()).map((entry) => entry.name);
  const other = files.filter((name) => name !== "index.ts");

  if (!files.includes("index.ts")) {
    problems.push(root + " requires index.ts");
  }

  if (other.length > 4) {
    problems.push(
      root + " has " + other.length + " files besides index.ts (maximum 4)",
    );
  }

  if (folders.length && other.length) {
    problems.push(root + " mixes folders and files");
  }

  if (!folders.length && !other.length) {
    problems.push(root + " has no implementation beside index.ts");
  }

  for (const name of [...other, ...folders.map((entry) => entry.name)]) {
    if (!/^[a-z][a-z0-9]*(?:\.[a-z0-9]+)*$/.test(name)) {
      problems.push(join(root, name) + " requires a simple name");
    }

    if (
      root.split("/").includes("src") &&
      (/\.(test|spec)\./.test(name) || name === "tests" || name === "test")
    ) {
      problems.push(join(root, name) + " belongs in tests/");
    }
  }

  for (const entry of folders) {
    inspect(join(root, basename(entry.name)), problems);
  }
}
