import { execFileSync } from "node:child_process";
import type { Browser } from "@playwright/test";
import { layoutCases } from "~/appearance/parity/layout";
import { casesFor } from "~/appearance/parity/selection";
import { tableOfContents } from "~/appearance/parity/states/reading";
import { viewports } from "~/appearance/visual/cases";

import { inspectDevice } from "./device";

export { inspectDevice };

type Device = { name: string; viewport: (typeof viewports)[keyof typeof viewports] };

export function inspectViewports<T>(inspect: (device: Device) => Promise<T>) {
  return Promise.all(
    Object.entries(viewports).map(([name, viewport]) => inspect({ name, viewport })),
  );
}

export async function inspectExtraWidths(
  browser: Browser,
  candidate: string,
  output: string,
) {
  const intermediate = await inspectDevice(
    browser,
    candidate,
    [...layoutCases, tableOfContents],
    { name: "intermediario", viewport: { width: 900, height: 900 } },
    output,
  );
  const narrow = await inspectDevice(
    browser,
    candidate,
    [tableOfContents],
    { name: "estreito", viewport: { width: 320, height: 780 } },
    output,
  );

  return [...intermediate, ...narrow];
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
