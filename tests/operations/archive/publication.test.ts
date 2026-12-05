import { Database } from "bun:sqlite";
import { expect } from "bun:test";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { catalogTest, catalogDatabaseTest as test } from "../../inputs/bun";
import { Deployment, migrate } from "../fixtures";
import { isolatedCatalog } from "../history/catalog";
import { external } from "../history/source";

function fixture(job: Deployment) {
  const cwd = isolatedCatalog(job, external(job, true));
  const config = join(job.root, "wrangler.json");
  const persist = join(job.root, "state");
  const manifest = join(cwd, "services/api/data/booklets.json");
  const catalog = JSON.parse(readFileSync(manifest, "utf8"));
  catalog.subjects = [
    { slug: "sociologia", name: "Sociologia", area: "Humanas", position: 1 },
  ];
  writeFileSync(manifest, JSON.stringify(catalog));
  writeFileSync(
    config,
    JSON.stringify({
      name: "atlas-publication",
      compatibility_date: "2026-11-27",
      d1_databases: [
        {
          binding: "DB",
          database_name: "atlas-test",
          database_id: crypto.randomUUID(),
        },
      ],
      r2_buckets: [{ binding: "R2", bucket_name: "atlas-editions" }],
    }),
  );
  const run = (...args: string[]) =>
    Bun.spawnSync({
      cwd,
      cmd: [
        process.execPath,
        "scripts/deploy/index.ts",
        "editions",
        "--local",
        "--config",
        config,
        "--persist-to",
        persist,
        "--out",
        job.out,
        ...args,
      ],
    });

  return { models: join(cwd, "services/api/data/models/item.json"), run, persist };
}

catalogTest("a CLI mantém o SQL publicado quando a próxima geração falha", () => {
  using job = new Deployment();
  const { run, models } = fixture(job);
  const first = run("--file-only");
  expect(first.exitCode, first.stderr.toString()).toBe(0);
  const file = join(job.out, "editions.sql");
  const original = readFileSync(file, "utf8");

  writeFileSync(models, "[{}]");
  expect(run("--file-only").exitCode).not.toBe(0);
  expect(readFileSync(file, "utf8")).toBe(original);
  expect(readdirSync(job.out).some((name) => name.endsWith(".tmp"))).toBe(false);
});

test("a CLI indica a falha do lote e o confirma na reaplicação ao Worker local", () => {
  using job = new Deployment();
  const { run, persist } = fixture(job);
  const first = run();
  expect(first.exitCode).not.toBe(0);
  expect(first.stderr.toString()).toContain("Falha na importação do lote D1");
  expect(first.stderr.toString()).not.toContain("confirmado em");
  const directory = join(persist, "v3/d1/miniflare-D1DatabaseObject");
  const name = readdirSync(directory).find((path) => path.endsWith(".sqlite"));

  if (!name) {
    throw new Error("O Worker local não criou a base D1 de teste.");
  }

  using db = new Database(join(directory, name));
  migrate(db);
  const repeat = run();

  expect(repeat.exitCode, repeat.stderr.toString()).toBe(0);
  expect(repeat.stderr.toString()).toContain("D1 lote 1/1");
  expect(repeat.stderr.toString()).toContain("confirmado em");
  expect(db.query("SELECT name FROM subjects").values()).toEqual([["Sociologia"]]);
}, 60_000);
