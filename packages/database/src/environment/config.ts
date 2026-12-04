import { existsSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { parseEnv } from "node:util";

export const projectRoot = resolve(import.meta.dirname, "../../../..");

export function loadRootEnv(
  root = projectRoot,
  environment: NodeJS.ProcessEnv = process.env,
): void {
  const path = resolve(root, ".env");

  if (!existsSync(path)) {
    return;
  }

  const entries = Object.entries(parseEnv(readFileSync(path, "utf8")));

  for (const [key, value] of entries) {
    if (environment[key] === undefined) {
      environment[key] = value;
    }
  }
}
