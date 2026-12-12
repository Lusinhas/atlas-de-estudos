import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { probe } from "~/platform/probe/flow";
import { forward, probeStudent } from "./index";

test("a sonda confirma a leitura e, com a conta de teste, reabre a anotação", async ({
  browser,
  site,
  viewport,
}) => {
  expect(await probe(browser, site.origin, viewport)).toMatchObject({
    status: "ok",
    lesson: "ok",
    notebook: "skipped",
  });

  const { email, password } = await probeStudent(site.host);
  const result = await probe(browser, site.origin, viewport, { email, password });
  expect(result).toMatchObject({
    status: "ok",
    lesson: "ok",
    notebook: "ok",
  });
  for (const stage of ["access", "lesson", "notebook", "logout"] as const) {
    expect(result.durationMs[stage]).toBeGreaterThanOrEqual(0);
  }
});

test("a sonda distingue falha ao abrir a aula de falha ao reabrir o caderno", async ({
  browser,
  site,
  viewport,
}) => {
  const { email, password } = await probeStudent(site.host);
  const credentials = { email, password };
  let unavailable = "/aulas";
  let opens = 0;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const path = new URL(request.url).pathname;
      if (path === "/caderno") {
        opens++;
      }

      if (path === unavailable && (path !== "/caderno" || opens === 2)) {
        return new Response(null, { status: 503 });
      }

      return forward(new URL(path, site.origin), request);
    },
  });

  try {
    expect(
      await probe(browser, server.url.origin, viewport, credentials),
    ).toMatchObject({
      status: "failed",
      lesson: "failed",
      notebook: "skipped",
    });
    unavailable = "/caderno";
    expect(
      await probe(browser, server.url.origin, viewport, credentials),
    ).toMatchObject({
      status: "failed",
      lesson: "ok",
      notebook: "failed",
    });
    expect(opens).toBe(2);
  } finally {
    await server.stop(true);
  }
});
