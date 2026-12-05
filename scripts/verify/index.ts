import { currentSources } from "../origin/repository";
import { layout } from "./layout";
import { separation } from "./spacing";

export async function verify(part?: string) {
  const errors: string[] = [];

  if (part !== "space") {
    for (const service of ["backend", "frontend"]) {
      layout(`services/${service}/src`, errors);
      layout(`services/${service}/tests`, errors, true);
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
