import { resolve } from "node:path";
import { layersOf } from "./layers.ts";
import { inspect } from "./tree.ts";

const root = resolve(import.meta.dirname, "../..");
const targets = [
  "scripts",
  "services/api/src",
  "services/api/tests",
  "services/web/src",
  "services/web/worker",
  "services/web/offline",
  "services/web/runtime",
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
