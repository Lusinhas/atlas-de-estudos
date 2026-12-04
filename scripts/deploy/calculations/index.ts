import { resolve } from "node:path";
import { type Options, Wrangler, write } from "../runtime";
import { calculationStatements } from "./apply";
import { calculations } from "./catalog";

export { applyCalculations, calculationStatements } from "./apply";
export { calculations } from "./catalog";

export function installCalculations(options: Options) {
  const catalog = calculations();
  const file = resolve(options.out, "calculations.sql");

  write(file, calculationStatements(catalog).join("\n") + "\n");

  if (!options.dry && catalog.size) {
    new Wrangler(options).apply(file);
  }

  console.log(JSON.stringify({ file, candidates: catalog.size }));
}
