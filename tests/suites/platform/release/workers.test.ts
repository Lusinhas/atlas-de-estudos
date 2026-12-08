import { afterAll, beforeAll, expect, test } from "bun:test";

import { release } from "@scripts/release";

const settings = {
  ATLAS_BACKEND_WORKER: "test-backend",
  ATLAS_FRONTEND_WORKER: "test-frontend",
  ATLAS_D1_ID: "41000000-0000-4000-8000-000000000001",
  ATLAS_R2_BUCKET: "test-media",
  WEB_DOMAIN: "https://atlas.example.org",
  ATLAS_MONITORING: "0",
  ATLAS_STUDENT_REGISTRATION_OPEN: "1",
  ATLAS_STUDENT_ACCESS_REQUIRED: "0",
  ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED: "1",
};
const previous = Object.fromEntries(
  Object.keys(settings).map((key) => [key, Bun.env[key]]),
);

beforeAll(() => Object.assign(Bun.env, settings));

afterAll(() => {
  for (const [key, value] of Object.entries(previous)) {
    if (value === undefined) {
      delete Bun.env[key];
    } else {
      Bun.env[key] = value;
    }
  }
});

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

test("encaminha valores vazios para devolver o controle ao painel", async () => {
  Bun.env.ATLAS_STUDENT_REGISTRATION_OPEN = "";
  Bun.env.ATLAS_STUDENT_ACCESS_REQUIRED = "";
  Bun.env.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED = "";

  try {
    await release("plan", async ([, , path]) => {
      const config = await Bun.file(path).json();
      if (config.name === settings.ATLAS_BACKEND_WORKER) {
        expect(config.vars.ATLAS_STUDENT_REGISTRATION_OPEN).toBe("");
        expect(config.vars.ATLAS_STUDENT_ACCESS_REQUIRED).toBe("");
        expect(config.vars.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED).toBe("");
      }
    });
  } finally {
    Bun.env.ATLAS_STUDENT_REGISTRATION_OPEN = settings.ATLAS_STUDENT_REGISTRATION_OPEN;
    Bun.env.ATLAS_STUDENT_ACCESS_REQUIRED = settings.ATLAS_STUDENT_ACCESS_REQUIRED;
    Bun.env.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED =
      settings.ATLAS_STUDENT_EMAIL_VERIFICATION_REQUIRED;
  }
});

test("ativa somente os logs solicitados nos dois Workers de produção", async () => {
  Bun.env.ATLAS_MONITORING = "1";
  const names: string[] = [];

  try {
    await release("plan", async ([, , path]) => {
      const config = await Bun.file(path).json();
      expect(config.vars.ATLAS_MONITORING).toBe("1");
      expect(config.observability).toEqual({
        enabled: true,
        redact_query_string: true,
        issues: { enabled: false },
        logs: { enabled: true, invocation_logs: false, persist: true },
        traces: { enabled: false },
      });
      names.push(config.name);
    });
  } finally {
    Bun.env.ATLAS_MONITORING = "0";
  }

  expect(names).toEqual([
    settings.ATLAS_BACKEND_WORKER,
    settings.ATLAS_FRONTEND_WORKER,
  ]);
});

test("interrompe a publicação no primeiro erro e remove a configuração temporária", async () => {
  const paths: string[] = [];

  await expect(
    release("deploy", async ([, , path]) => {
      paths.push(path);
      throw new Error("Worker indisponível");
    }),
  ).rejects.toThrow("Worker indisponível");

  expect(paths).toHaveLength(1);
  expect(paths[0]).toMatch(/^services\/backend\//);
  expect(await Bun.file(paths[0]).exists()).toBe(false);
});

test("valida a origem dos links de e-mail antes de chamar o Wrangler", async () => {
  const previousSender = Bun.env.STUDENT_EMAIL_FROM;
  Bun.env.STUDENT_EMAIL_FROM = "contas@atlas.example.org";
  delete Bun.env.WEB_DOMAIN;
  let calls = 0;

  try {
    await expect(
      release("plan", async () => {
        calls++;
      }),
    ).rejects.toThrow("WEB_DOMAIN");
    expect(calls).toBe(0);

    await release("migrate-remote", async (args) => {
      expect(args.slice(0, 4)).toEqual(["d1", "migrations", "apply", "DB"]);
      calls++;
    });
    expect(calls).toBe(1);
  } finally {
    Bun.env.WEB_DOMAIN = settings.WEB_DOMAIN;
    if (previousSender === undefined) {
      delete Bun.env.STUDENT_EMAIL_FROM;
    } else {
      Bun.env.STUDENT_EMAIL_FROM = previousSender;
    }
  }
});
