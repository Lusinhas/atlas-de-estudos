import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { cookie, credentials } from "~/platform/probe/doubles";
import { ProbeIdentity } from "~/platform/probe/network";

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
