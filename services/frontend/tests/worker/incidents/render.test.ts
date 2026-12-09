import { expect, test } from "bun:test";
import worker from "~/application/server";
import type { Environment } from "~/application/worker";
import { marker, observed, request, unavailable } from "../../support/requests";
import { Incidents } from "./fixture";

const incidents = new Incidents();

test("o SSR distingue conexão, leitura e renderização sem registrar a exceção", async () => {
  const malformed = () => new Response(marker);
  const incomplete = () => Response.json({ course: { title: marker } });

  for (const [fetch, category] of [
    [unavailable, "api_binding"],
    [malformed, "ssr_data"],
    [incomplete, "ssr_render"],
  ] as const) {
    const env: Environment = {
      ...observed,
      API: {
        fetch: async (request) =>
          new URL(request.url).pathname === "/api/student/session"
            ? Response.json({
                accessRequired: false,
                authenticated: false,
                pendingMfa: false,
                methods: [],
                registrationOpen: false,
                emailVerificationRequired: false,
              })
            : fetch(),
      },
    };
    const response = await worker.fetch(request(`/aulas/${marker}`), env);

    expect(response.status).toBe(503);
    expect(response.headers.get("referrer-policy")).toBe("no-referrer");
    expect(response.headers.get("cross-origin-embedder-policy")).toBe("credentialless");
    expect(response.headers.get("content-security-policy")).toContain("object-src");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.text()).toMatch(
      /class="crumb"[^>]*>.*?href="\/aulas"[^>]*>(?:<svg.*?<\/svg>)?Biblioteca/u,
    );
    incidents.expect(response, category);
  }

  expect(incidents.log).toHaveBeenCalledTimes(3);
});

test("a falha ao consultar a sessão é correlacionada na capa restrita e em arquivos protegidos", async () => {
  const env = { ...observed, API: { fetch: async () => new Response(marker) } };
  const home = await worker.fetch(request("/"), env);
  expect(home.status).toBe(200);
  incidents.expect(home, "ssr_data", 503);

  const docs = await worker.fetch(request("/api/docs", "HEAD"), env);
  expect(docs.status).toBe(503);
  expect(docs.body).toBeNull();
  incidents.expect(docs, "ssr_data");

  const script = await worker.fetch(request("/sw.js"), observed);
  expect(script.status).toBe(503);
  incidents.expect(script, "api_binding");
  expect(incidents.log).toHaveBeenCalledTimes(3);
});
