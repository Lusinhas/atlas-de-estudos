import { resolve } from "node:path";
import { layersOf } from "./layers.ts";
import { inspect } from "./tree.ts";

const root = resolve(import.meta.dirname, "../..");
const libraries = ["authoring", "core", "notebook", "transport"];
const targets = [
  "scripts",
  ...libraries.flatMap((name) => [`packages/${name}/src`, `packages/${name}/tests`]),
  "services/backend/src",
  "services/backend/tests",
  "services/frontend/src",
  "services/frontend/app",
  "services/frontend/worker",
  "services/frontend/tooling",
  "services/frontend/runtime",
  "tests",
];

export function verify() {
  return [
    ...layersOf(root),
    ...targets.flatMap((name) => inspect(resolve(root, name), root)),
  ];
}

if (import.meta.main) {
  const errors = verify();
  if (errors.length) {
    process.stderr.write(`${errors.join("\n")}\n`);
    process.exitCode = 1;
  } else {
    process.stdout.write("Estrutura dos módulos verificada.\n");
  }
}
