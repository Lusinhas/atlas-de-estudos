import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import worker from "~/application/server";
import type { Environment } from "~/application/worker";
import { bindings, marker, observed, request, unavailable } from "./requests";

let log: ReturnType<typeof quiet>;

function quiet() {
  return spyOn(console, "error").mockImplementation(() => {});
}

beforeEach(() => {
  log = quiet();
});

afterEach(() => {
  log.mockRestore();
});

test("o monitoramento exige ativação explícita", async () => {
  for (const setting of [undefined, "0", "true"]) {
    const env = { ...bindings, ATLAS_MONITORING: setting };
    const response = await worker.fetch(request(`/api/search?search=${marker}`), env);

    expect(response.status).toBe(503);
  }

  expect(log).not.toHaveBeenCalled();
});

test("o proxy registra apenas categoria e status sem expor dados da requisição", async () => {
  const response = await worker.fetch(request(`/api/sync/${marker}`, "POST"), observed);
  const error = (await response.json()).error;

  expect(response.status).toBe(503);
  expect(error.requestId).toBe(response.headers.get("x-request-id"));
  expect(JSON.stringify(error)).not.toContain(marker);
  expect(log.mock.calls).toEqual([[{ category: "api_binding", status: 503 }]]);
});

test("falhas de arquivos mantêm o status e respeitam HEAD", async () => {
  const missing = new Response(null, { status: 404 });
  const busy = new Response(null, { status: 502, headers: { "retry-after": "12" } });

  for (const response of [missing, busy]) {
    const env = { ...observed, ASSETS: { fetch: async () => response } };
    const received = await worker.fetch(request(`/art/${marker}`), env);

    expect(received).toBe(response);
  }

  const response = await worker.fetch(request(`/art/${marker}`, "HEAD"), observed);

  expect(response.body).toBeNull();
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(log.mock.calls).toEqual([
    [{ category: "asset_binding", status: 502 }],
    [{ category: "asset_binding", status: 503 }],
  ]);
});

test("respostas de erro do backend passam sem duplicar o registro", async () => {
  const upstream = () => new Response(marker, { status: 502 });
  const env = { ...observed, API: { fetch: async () => upstream() } };

  for (const path of ["/api/search", "/busca?busca=texto"]) {
    expect((await worker.fetch(request(path), env)).status).toBe(502);
  }

  expect(log).not.toHaveBeenCalled();
});

test("o SSR distingue conexão, leitura e renderização sem registrar a exceção", async () => {
  const malformed = () => new Response(marker);
  const incomplete = () => Response.json({ course: { title: marker } });

  for (const fetch of [unavailable, malformed, incomplete]) {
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
  }

  expect(log.mock.calls).toEqual([
    [{ category: "api_binding", status: 503 }],
    [{ category: "ssr_data", status: 503 }],
    [{ category: "ssr_render", status: 503 }],
  ]);
});
