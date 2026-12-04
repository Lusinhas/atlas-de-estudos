import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

function* walk(base: string): Generator<string> {
  if (!existsSync(base)) {
    return;
  }

  for (const entry of readdirSync(base, { withFileTypes: true })) {
    const path = join(base, entry.name);

    if (entry.isDirectory()) {
      yield* walk(path);
    } else if (/\.tsx?$/.test(entry.name)) {
      yield path;
    }
  }
}

export function* sources(packages: string[], includeProject: boolean) {
  for (const name of packages) {
    for (const root of ["src", "tests", "worker", "app"]) {
      yield* walk(join(name, root));
    }
  }

  if (includeProject) {
    yield* walk("scripts");
    yield* walk("tests");
    yield "playwright.config.ts";
  }
}
