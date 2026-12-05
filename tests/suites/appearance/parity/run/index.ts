import { execFileSync } from "node:child_process";
import type { Browser } from "@playwright/test";
import { layoutCases } from "~/appearance/parity/layout";
import { casesFor } from "~/appearance/parity/selection";
import { viewports } from "~/appearance/visual/cases";

import { inspectDevice } from "./device";

export { inspectDevice };

type Device = { name: string; viewport: (typeof viewports)[keyof typeof viewports] };

export function inspectViewports<T>(inspect: (device: Device) => Promise<T>) {
  return Promise.all(
    Object.entries(viewports).map(([name, viewport]) => inspect({ name, viewport })),
  );
}

export function inspectIntermediate(
  browser: Browser,
  candidate: string,
  output: string,
) {
  const viewport = { width: 900, height: 900 };

  return inspectDevice(
    browser,
    candidate,
    layoutCases,
    { name: "intermediario", viewport },
    output,
  );
}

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
