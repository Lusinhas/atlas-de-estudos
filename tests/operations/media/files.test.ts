import { expect, test } from "bun:test";
import { symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cli, Deployment, writeSource } from "../fixtures";
import { asset } from "../inventory/fixtures";

test("a simulação valida o tamanho e a localização de cada arquivo", () => {
  using job = new Deployment();
  const file = asset("media/arte.webp");
  job.archive.assets = [file];
  writeSource(job.archive);
  writeFileSync(join(job.archive.root, file.sourcePath), "abc");

  const run = () => cli("deploy:r2", job.archive.root, job.out, ["--dry-run"]);
  expect(run().status).toBe(0);
  writeFileSync(join(job.archive.root, file.sourcePath), "abcd");
  const wrongSize = run();
  expect(wrongSize.status).toBe(1);
  expect(wrongSize.stdout).toContain("tamanho divergente");

  const outside = join(job.root, "exterior");
  writeFileSync(outside, "abc");
  symlinkSync(outside, join(job.archive.root, "atalho"));
  job.archive.assets = [{ ...file, sourcePath: "atalho" }];
  writeSource(job.archive);
  const outsideSource = run();
  expect(outsideSource.status).toBe(1);
  expect(outsideSource.stdout).toContain("fora");
});

test("a CLI valida limites de operação antes de iniciar a leitura", () => {
  using job = new Deployment();
  writeSource(job.archive);
  const run = (...flags: string[]) =>
    cli("deploy:r2", job.archive.root, job.out, ["--dry-run", ...flags]);

  expect(run("--limit=0", "--concurrency=32").status).toBe(0);
  expect(run("--sample=3x").status).toBe(1);
  expect(run("--remote", "--local").status).toBe(1);

  for (const value of ["0", "65", "3.5", "abc"]) {
    const invalid = run("--concurrency=" + value);
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("concorrência");
  }
});
