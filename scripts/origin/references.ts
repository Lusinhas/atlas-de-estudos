import { execFileSync, spawnSync } from "node:child_process";

const originals = [
  "74df0acdf84fca9bf13e00644ea7c636261d2575",
  "195645a8a2cce8602991243c9a0c055a8244654b",
];

export function references(requested: string[]) {
  if (requested.length) {
    return requested;
  }

  const missing = originals.filter(
    (commit) =>
      spawnSync("git", ["cat-file", "-e", commit], { stdio: "ignore" }).status !== 0,
  );

  if (missing.length) {
    execFileSync("git", ["fetch", "--no-tags", "--depth=1", "origin", ...missing], {
      stdio: "inherit",
    });
  }

  return originals;
}
