import { readFileSync, writeFileSync } from "node:fs";

import { workspacePaths } from "../workspaces";
import { sources } from "./files";
import { missingSpaces } from "./rules";

const correct = process.argv.includes("--write");
const selected = process.argv.slice(2).filter((name) => name !== "--write");
const paths = workspacePaths();
const roots = selected.length
  ? selected.map((name) => {
      const path = paths.get(name);

      if (!path) {
        throw new Error("Unknown workspace: " + name);
      }

      return path;
    })
  : [...paths.values()];

let visited = 0;
let affected = 0;

for (const path of sources(roots, !selected.length)) {
  const code = readFileSync(path, "utf8");
  const missing = missingSpaces(code, path);

  visited++;

  if (!missing.length) {
    continue;
  }

  affected++;

  if (correct) {
    const lines = code.split("\n");

    for (const line of missing) {
      lines.splice(line, 0, "");
    }

    writeFileSync(path, lines.join("\n"));
  } else {
    console.error(
      path +
        " requires spacing at lines " +
        missing
          .reverse()
          .map((i) => i + 1)
          .join(", "),
    );
  }
}

console.log({ files: visited, affected, corrected: correct });

if (affected && !correct) {
  process.exitCode = 1;
}
