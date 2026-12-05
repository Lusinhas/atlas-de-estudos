import { existsSync, readdirSync } from "node:fs";

import { currentSources } from "../origin/repository";
import { layout } from "./layout";
import { separation } from "./spacing";

export async function verify(part?: string) {
  const errors: string[] = [];

  if (part !== "space") {
    const packages = readdirSync("packages", { withFileTypes: true })
      .filter((entry) => entry.isDirectory() && entry.name !== "node_modules")
      .map((entry) => `packages/${entry.name}`);
    for (const path of [...packages, "services/backend", "services/frontend"]) {
      for (const name of ["src", "tests"]) {
        const directory = `${path}/${name}`;
        if (existsSync(directory)) {
          layout(directory, errors, name === "tests");
        }
      }
    }
    layout("services/frontend/scripts", errors);
    for (const group of ["local", "release", "verify", "origin"]) {
      layout(`scripts/${group}`, errors);
    }
    layout("tests/browser", errors, true);
    layout("tests/http", errors, true);
    layout("tests/visual", errors, true);
    layout("tests/support", errors, true);
  }

  if (part !== "tree") {
    for (const { path, body } of currentSources()) {
      errors.push(...separation(body, path));
    }
  }

  if (errors.length) {
    throw new Error(errors.join("\n"));
  }
}
