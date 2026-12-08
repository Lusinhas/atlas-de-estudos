import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { probe } from "~/platform/probe/flow";
import { ProbeIdentity } from "~/platform/probe/network";
import { forward, probeStudent } from "./index";

const credentials = { email: "student@example.invalid", password: "fixture" };
const cookie = `atlas_student_session=${"a".repeat(64)}`;

test.use({ trace: "off", screenshot: "off", video: "off" });

test("uma falha HTTP no acesso da sonda é atribuída ao serviço", async () => {
  let failure = "login";
  let code = 503;
  let logouts = 0;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    fetch(request) {
      const path = new URL(request.url).pathname;
      if (path.endsWith("/logout")) {
        logouts++;
        return Response.json({});
      }

      if (path.endsWith("/session") && !request.headers.has("cookie")) {
        return Response.json({ accessRequired: true });
      }

      if (path.endsWith(`/${failure}`)) return new Response(null, { status: code });
      return Response.json({}, { headers: { "set-cookie": `${cookie}; HttpOnly` } });
    },
  });

  try {
    for (const stage of ["login", "session"]) {
      failure = stage;
      for (const [http, state] of [
        [503, "failed"],
        [408, "failed"],
        [429, "failed"],
        [401, "configuration"],
      ] as const) {
        code = http;
        const identity = new ProbeIdentity(
          server.url.origin,
          AbortSignal.timeout(3000),
        );
        try {
          expect(await identity.start(credentials)).toBe(state);
        } finally {
          await identity.close();
        }
      }
    }

    expect(logouts).toBe(4);
  } finally {
    await server.stop(true);
  }
});

test("a sonda restrita usa apenas a sessão de estudante em requisições autorizadas", async ({
  browser,
  site,
  viewport,
}) => {
  const { cookie: session } = await probeStudent(site.host);
  const calls: string[] = [];
  let role = "student";
  let pendingMfa = false;
  let redirectLogin = false;
  let valid = true;
  const server = Bun.serve({
    hostname: "127.0.0.1",
    port: 0,
    async fetch(request) {
      const path = new URL(request.url).pathname;
      const authenticated = request.headers.get("cookie") === cookie;
      calls.push(`${request.method} ${path}`);

      if (path === "/api/student/session") {
        return Response.json({
          accessRequired: true,
          authenticated: authenticated && !pendingMfa,
          pendingMfa,
          role,
          methods: pendingMfa ? ["totp"] : [],
        });
      }

      if (path === "/api/student/login") {
        if (redirectLogin) {
          return Response.redirect(new URL("/aulas", request.url), 303);
        }

        const body = await request.json();
        valid &&=
          request.method === "POST" &&
          !authenticated &&
          request.headers.get("origin") === server.url.origin &&
          body.email === credentials.email &&
          body.password === credentials.password;
        return Response.json({}, { headers: { "set-cookie": `${cookie}; HttpOnly` } });
      }

      if (path === "/api/student/logout") {
        valid &&= authenticated && request.method === "POST";
        return Response.json({ ok: true });
      }

      const protectedPath = /^\/(?:aulas|caderno|api)(?:\/|$)/.test(path);
      valid &&= request.method === "GET" && authenticated === protectedPath;
      return forward(
        new URL(path, site.origin),
        undefined,
        authenticated ? session : "",
      );
    },
  });

  try {
    const probeLocal = (secrets = {}) =>
      probe(browser, server.url.origin, viewport, secrets);
    expect((await probeLocal()).status).toBe("restricted");
    expect(calls.splice(0)).toEqual(["GET /api/student/session"]);

    redirectLogin = true;
    expect((await probeLocal(credentials)).status).toBe("configuration");
    expect(calls.splice(0)).toEqual([
      "GET /api/student/session",
      "POST /api/student/login",
    ]);
    redirectLogin = false;

    for (const requestedRole of ["editor", "admin", "student"]) {
      role = requestedRole;
      pendingMfa = requestedRole === "student";
      expect((await probeLocal(credentials)).status).toBe("configuration");
      expect(calls.splice(0)).toEqual([
        "GET /api/student/session",
        "POST /api/student/login",
        "GET /api/student/session",
        "POST /api/student/logout",
      ]);
    }

    pendingMfa = false;
    expect((await probeLocal(credentials)).status).toBe("ok");
    expect(calls.at(-1)).toBe("POST /api/student/logout");
    expect(valid).toBe(true);
  } finally {
    await server.stop(true);
  }
});
