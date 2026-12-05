import { execFileSync, spawnSync } from "node:child_process";

const originals = [
  "60151e7031515f5606d91ae7a8693aa5241b4598",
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
