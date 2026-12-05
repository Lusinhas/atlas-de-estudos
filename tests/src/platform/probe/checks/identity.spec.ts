import { expect, test } from "@playwright/test";
import { probe } from "~/platform/probe/flow";
import { forward } from "./index";

const credentials = { email: "student@example.invalid", password: "fixture" };
const cookie = `atlas_student_session=${"a".repeat(64)}`;

test.use({ trace: "off", screenshot: "off", video: "off" });

test("a sonda restrita usa apenas a sessão de estudante em requisições autorizadas", async ({
  browser,
  baseURL,
  viewport,
}) => {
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
      return forward(new URL(path, baseURL));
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
