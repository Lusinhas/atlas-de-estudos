import { relative } from "node:path";

import { currentSources, projectFiles } from "../origin/repository";
import { layout, suiteDirectories } from "./layout";
import { inventory } from "./manual";
import { separation } from "./spacing";

const independentSuites = [
  "features",
  "appearance/rendering",
  "appearance/parity/checks",
  "platform/release",
  "platform/structure",
];

function testIndex(path: string) {
  const scope = relative("tests/suites", path);

  return (
    scope.includes("/") &&
    !independentSuites.some((suite) => scope === suite || scope.startsWith(`${suite}/`))
  );
}

export async function verify(part?: string) {
  if (part === "docs") {
    const issues = inventory();
    if (issues.length) {
      throw new Error(issues.join("\n"));
    }

    return;
  }

  const errors: string[] = [];
  const files = projectFiles();

  if (part !== "space") {
    for (const service of ["backend", "frontend"]) {
      layout(`services/${service}/src`, errors);
      layout(`services/${service}/tests`, errors, () => false);
    }

    layout("services/frontend/scripts", errors);
    errors.push(...suiteDirectories(files));
    layout("tests/suites", errors, testIndex);

    const groups = new Set<string>();

    for (const path of files) {
      const group = /^scripts\/[^/]+(?=\/)/.exec(path)?.[0];

      if (group) {
        groups.add(group);
      }
    }

    for (const group of groups) {
      layout(group, errors);
    }
  }

  if (part !== "tree") {
    for (const { path, body } of currentSources(files)) {
      errors.push(...separation(body, path));
    }
  }

  if (errors.length) {
    throw new Error(errors.join("\n"));
  }
}
