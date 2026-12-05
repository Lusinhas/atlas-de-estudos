import { expect, test } from "bun:test";
import { symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { cli, Deployment } from "../fixtures";
import { mediaFiles, mediaProject } from "../inventory/fixtures";

test("a simulação valida o tamanho e a localização de cada arquivo", () => {
  using job = new Deployment();
  const [file] = mediaFiles(job, ["abc"]);

  if (!file) {
    throw new Error("Falta a mídia de teste.");
  }

  const run = () => cli(job.out, ["--dry-run"], mediaProject(job));
  expect(run().status).toBe(0);
  writeFileSync(join(job.archive.root, file.sourcePath), "abcd");
  const wrongSize = run();
  expect(wrongSize.status).toBe(1);
  expect(wrongSize.stderr).toContain("tamanho divergente");

  writeFileSync(join(job.archive.root, file.sourcePath), "def");
  const wrongDigest = run();
  expect(wrongDigest.status).toBe(1);
  expect(wrongDigest.stderr).toContain(file.key);

  const outside = join(job.root, "exterior");
  writeFileSync(outside, "abc");
  symlinkSync(outside, join(job.archive.root, "atalho"));
  job.archive.assets = [{ ...file, sourcePath: "atalho" }];
  const outsideSource = run();
  expect(outsideSource.status).toBe(1);
  expect(outsideSource.stderr).toContain("fora");
});

test("a CLI valida limites de operação antes de iniciar a leitura", () => {
  using job = new Deployment();
  const cwd = mediaProject(job);
  const run = (...flags: string[]) => cli(job.out, ["--dry-run", ...flags], cwd);

  expect(run("--limit=0", "--concurrency=32").status).toBe(0);
  expect(run("--sample=3x").status).toBe(1);
  expect(run("--remote", "--local").status).toBe(1);

  for (const value of ["0", "65", "3.5", "abc"]) {
    const invalid = run(`--concurrency=${value}`);
    expect(invalid.status).toBe(1);
    expect(invalid.stderr).toContain("concorrência");
  }
});
