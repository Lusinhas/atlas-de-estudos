import { currentSources } from "../origin/repository";
import { layout } from "./layout";
import { separation } from "./spacing";

export async function verify(part?: string) {
  const errors: string[] = [];
  const sources = currentSources();

  if (part !== "space") {
    for (const service of ["backend", "frontend"]) {
      layout(`services/${service}/src`, errors);
      layout(`services/${service}/tests`, errors, true);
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
      layout(group, errors, group.startsWith("tests/"));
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
