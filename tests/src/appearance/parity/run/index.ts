import { execFileSync } from "node:child_process";
import { casesFor } from "~/appearance/parity/selection";

export { inspectDevice } from "./device";

export function testCases(base: string | undefined) {
  if (!base || /^0{40}$/.test(base)) {
    return casesFor([], true);
  }

  const commit = execFileSync("git", [
    "rev-parse",
    "--verify",
    "--end-of-options",
    `${base}^{commit}`,
  ])
    .toString()
    .trim();
  const files = execFileSync("git", [
    "diff",
    "--name-only",
    "--no-renames",
    "-z",
    commit,
    "--",
  ])
    .toString()
    .split("\0")
    .filter(Boolean);

  return casesFor(files, false);
}
