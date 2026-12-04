import { expect, test } from "bun:test";
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cli, Deployment, writeSource } from "../fixtures";
import { asset } from "../inventory/fixtures";

test("o binding local recebe as mídias da fonte e do suplemento de diretórios distintos", () => {
  using job = new Deployment();
  job.archive.assets.push(asset("media/figura-do-teste"));
  writeSource(job.archive);
  writeFileSync(join(job.archive.root, "file"), "abc");
  const flags = [
    "--editions",
    "--local",
    "--limit",
    "2",
    "--persist-to",
    join(job.root, "estado"),
  ];
  const result = cli("deploy:r2", job.archive.root, job.out, flags);
  expect(result.status, result.stderr).toBe(0);
  const report = () =>
    JSON.parse(readFileSync(join(job.out, "r2/report.json"), "utf8"));
  expect(report()).toMatchObject({ uploaded: 2, skipped: 0, failed: 0 });

  const again = cli("deploy:r2", job.archive.root, job.out, flags);
  expect(again.status, again.stderr).toBe(0);
  expect(report()).toMatchObject({ uploaded: 0, skipped: 2, failed: 0 });

  const verified = cli("deploy:verify", job.archive.root, job.out, [
    "--skip-d1",
    ...flags,
  ]);
  expect(verified.status, verified.stderr).toBe(0);
}, 30_000);
