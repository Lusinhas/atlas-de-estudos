import { expect, test } from "bun:test";

import { databaseId, Workspace } from "./index";

test("configures the domain, private Worker and storage from the root dotenv", () => {
  using workspace = new Workspace();
  const run = workspace.run("configure");
  expect(run.status, run.stderr).toBe(0);
  const api = JSON.parse(workspace.config("api"));
  const web = JSON.parse(workspace.config("web"));

  expect(api.name).toBe("estudos-interno");
  expect(api.workers_dev).toBe(false);
  expect(api.routes).toEqual([]);
  expect(api.triggers).toEqual({ crons: ["*/15 * * * *"] });
  expect(api.d1_databases[0]).toMatchObject({
    binding: "DB",
    database_name: "acervo",
    database_id: databaseId,
  });
  expect(api.r2_buckets).toEqual([{ binding: "R2", bucket_name: "midia" }]);
  expect(api.vars.R2_BUCKET).toBe(api.r2_buckets[0].bucket_name);
  expect(api.vars.WEB_ORIGIN).toBe("https://estudos.example.org");
  expect(web.name).toBe("estudos-publico");
  expect(web.triggers).toBeUndefined();
  expect(web.services).toEqual([{ binding: "API", service: api.name }]);
  expect(web.routes).toEqual([{ pattern: "estudos.example.org", custom_domain: true }]);
  expect(web.workers_dev).toBe(false);
});

test("keeps publishing credentials out of both generated configurations", () => {
  using workspace = new Workspace();
  const run = workspace.run("configure");
  expect(run.status, run.stderr).toBe(0);

  for (const service of ["api", "web"] as const) {
    const contents = workspace.config(service);
    const generated = JSON.parse(contents);

    expect(generated.secrets.required).toEqual([]);
    expect(contents).not.toMatch(/credentials-for-test-only|private-key-for-test-only/);
  }
});

test("prefers CI settings over the values in the root dotenv", () => {
  using workspace = new Workspace();
  const overrides = { WEB_WORKER_NAME: "from-ci", WEB_DOMAIN: "" };
  const run = workspace.run("configure", ["web"], overrides);
  expect(run.status, run.stderr).toBe(0);
  const web = JSON.parse(workspace.config("web"));

  expect(web.name).toBe("from-ci");
  expect(web.workers_dev).toBe(true);
  expect(web.routes).toEqual([]);
});

test("rejects a public domain with a path", () => {
  using workspace = new Workspace();
  const overrides = { WEB_DOMAIN: "https://estudos.org/sub" };
  const run = workspace.run("configure", ["web"], overrides);

  expect(run.status).toBe(1);
  expect(run.stderr).toContain("WEB_DOMAIN");
});
