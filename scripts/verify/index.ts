import { currentSources } from "../origin/repository";
import { layout } from "./layout";
import { separation } from "./spacing";

const independentSuites = new Set([
  "tests/browser",
  "tests/release",
  "tests/structure",
]);

export async function verify(part?: string) {
  const errors: string[] = [];
  const sources = currentSources();

  if (part !== "space") {
    for (const service of ["backend", "frontend"]) {
      layout(`services/${service}/src`, errors);
      layout(`services/${service}/tests`, errors, false);
    }

    layout("services/frontend/scripts", errors);

    const groups = new Set<string>();

    for (const { path } of sources) {
      const group = /^(?:scripts|tests)\/[^/]+(?=\/)/.exec(path)?.[0];

      if (group) {
        groups.add(group);
      }
    }

    for (const group of groups) {
      layout(group, errors, !independentSuites.has(group));
    }
  }

  if (part !== "tree") {
    for (const { path, body } of sources) {
      errors.push(...separation(body, path));
    }
  }

  if (errors.length) {
    throw new Error(errors.join("\n"));
  }
}
