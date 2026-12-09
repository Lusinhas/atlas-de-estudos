import { expect, test } from "bun:test";
import { release } from "@scripts/release";
import { settings, useSettings } from "./settings";

useSettings();

test("aplica as migrações somente ao banco do backend configurado", async () => {
  let calls = 0;

  await release("migrate-remote", async (args) => {
    const path = args[6];
    expect(args).toEqual([
      "d1",
      "migrations",
      "apply",
      "DB",
      "--remote",
      "--config",
      path,
    ]);
    expect(path).toMatch(/^services\/backend\/wrangler\.task\./);

    const config = await Bun.file(path).json();
    expect(config.d1_databases).toEqual([
      {
        binding: "DB",
        database_id: settings.ATLAS_D1_ID,
        migrations_dir: "migrations",
      },
    ]);
    calls++;
  });

  expect(calls).toBe(1);
});

test("publica o backend antes do frontend e preserva os bindings da instalação", async () => {
  const names: string[] = [];

  await release("deploy", async ([command, flag, path, ...extra]) => {
    expect([command, flag, ...extra]).toEqual(["deploy", "--config"]);
    const config = await Bun.file(path).json();
    names.push(config.name);
    expect(config.preview_urls).toBe(false);
    expect(config.vars.ATLAS_MONITORING).toBe("0");
    expect(config.observability.logs.enabled).toBe(false);

    if (config.name === settings.ATLAS_BACKEND_WORKER) {
      expect(config.keep_vars).toBe(true);
      expect(config.vars.WEB_ORIGIN).toBe(settings.WEB_DOMAIN);
      expect(config.vars.ATLAS_STUDENT_REGISTRATION_OPEN).toBe("1");
      expect(config.vars.ATLAS_STUDENT_ACCESS_REQUIRED).toBe("0");
      expect(config.vars.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED).toBe("1");
      expect(config.r2_buckets).toEqual([
        { binding: "MEDIA", bucket_name: settings.ATLAS_R2_BUCKET },
      ]);
      expect(config.secrets).toEqual({ required: ["ATLAS_NOTEBOOK_KEY"] });
      expect(JSON.stringify(config)).not.toContain("ATLAS_NOTEBOOK_KEY=");
      expect(config.durable_objects.bindings).toEqual([
        { name: "NOTEBOOK_ROOMS", class_name: "NotebookRoom" },
      ]);
      expect(config.migrations).toEqual([
        { tag: "notebook-rooms", new_sqlite_classes: ["NotebookRoom"] },
      ]);
    } else {
      expect(config.workers_dev).toBe(true);
      expect(config.vars.ATLAS_STUDENT_REGISTRATION_OPEN).toBeUndefined();
      expect(config.vars.ATLAS_STUDENT_ACCESS_REQUIRED).toBeUndefined();
      expect(config.vars.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED).toBeUndefined();
      expect(config.services).toEqual([
        { binding: "API", service: settings.ATLAS_BACKEND_WORKER },
      ]);
    }
  });

  expect(names).toEqual([
    settings.ATLAS_BACKEND_WORKER,
    settings.ATLAS_FRONTEND_WORKER,
  ]);
});
