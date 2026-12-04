import { existsSync } from "node:fs";
import { join } from "node:path";
import { inspectServices, workspacePaths } from "../workspaces";
import { inspect } from "./inspect";

const selected = process.argv.slice(2);
const failures: string[] = [];
const paths = workspacePaths();

for (const name of selected.length ? selected : paths.keys()) {
  const base = paths.get(name);

  if (!base) {
    failures.push(name + " is not a workspace");
    continue;
  }

  for (const directory of ["src", "tests", "app", "worker"]) {
    const root = join(base, directory);

    if (existsSync(root)) {
      inspect(root, failures);
    } else if (directory === "src") {
      failures.push(root + " is missing");
    }
  }

  if (existsSync(join(base, "test"))) {
    failures.push(base + "/test must be named tests");
  }
}

if (!selected.length) {
  inspectServices(failures);
  inspect("scripts", failures);

  if (existsSync("tests")) {
    inspect("tests", failures);
  }
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Workspace structure verified.");
}
