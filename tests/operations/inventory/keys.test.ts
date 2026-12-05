import { expect, test } from "bun:test";
import { cli, Deployment } from "../fixtures";
import { mediaFiles, mediaProject } from "./fixtures";

test("a simulação indica a chave incompatível do manifesto", () => {
  using job = new Deployment();
  const [asset] = mediaFiles(job, ["abc"]);

  if (!asset) {
    throw new Error("Falta a mídia de teste.");
  }

  const key = "midia/foto.webp";
  job.archive.assets = [asset, { ...asset, key }];
  const result = cli(job.out, ["--dry-run"], mediaProject(job));

  expect(result.status).toBe(1);
  expect(result.stderr).toContain(key);
});
