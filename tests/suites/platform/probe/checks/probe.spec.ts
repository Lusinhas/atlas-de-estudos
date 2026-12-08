import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { probe } from "~/platform/probe/flow";
import { origin, PublicAccess } from "~/platform/probe/network";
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

test("a leitura pública retira credenciais e bloqueia outros destinos e métodos", async ({
  context,
  page,
}) => {
  const calls: string[] = [];
  let credentials = false;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      calls.push(path);
      credentials ||=
        request.headers.has("cookie") || request.headers.has("authorization");
      if (path.endsWith(".js")) {
        return Response.redirect(new URL("/restrito", request.url));
      }

      return new Response("<main>Teste local</main>", {
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    },
  });

  try {
    const access = new PublicAccess(server.url.origin);
    await context.route(/.*/, (route) =>
      access.handle(route, AbortSignal.timeout(5000)),
    );
    await context.addCookies([
      { url: server.url.origin, name: "fixture", value: "local" },
    ]);
    await page.goto(new URL("/aulas", server.url).href);
    await page.evaluate(async () => {
      const headers = { authorization: "local" };
      await Promise.allSettled([
        fetch("/api/lessons", { headers }),
        fetch("/api/lessons", { method: "POST" }),
        fetch("/api/lessons?busca=local"),
        fetch("/api/admin/me"),
        fetch("/api/vaults"),
        fetch("/assets/fixture.js"),
        fetch(`http://localhost:${location.port}/aulas`),
      ]);
    });

    expect(credentials).toBe(false);
    expect(calls.sort()).toEqual(["/api/lessons", "/assets/fixture.js", "/aulas"]);
    expect(() => origin("https://usuario@atlas.example/aulas")).toThrow();
    expect(() => origin("http://atlas.example")).toThrow();
    expect(() => origin("https://192.168.0.1")).toThrow();
  } finally {
    await server.stop(true);
  }
});
