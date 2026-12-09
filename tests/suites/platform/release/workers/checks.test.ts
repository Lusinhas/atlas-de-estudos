import { expect, test } from "bun:test";
import { release } from "@scripts/release";
import { settings, useSettings } from "./settings";

useSettings();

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
