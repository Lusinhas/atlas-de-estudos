import { afterEach, beforeEach, expect, spyOn, test } from "bun:test";
import worker from "~/application/server";
import type { Environment } from "~/application/worker";
import { bindings, marker, observed, request, unavailable } from "./requests";

let log: ReturnType<typeof quiet>;

function quiet() {
  return spyOn(console, "error").mockImplementation(() => {});
}

function expectIncident(
  response: Response,
  category: string,
  status = response.status,
) {
  const requestId = response.headers.get("x-request-id");
  expect(requestId).toMatch(/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/u);
  expect(requestId).not.toBe(marker);
  expect(log.mock.lastCall).toEqual([
    { category, status, requestId, durationMs: expect.any(Number) },
  ]);
  const duration = log.mock.lastCall?.[0].durationMs;
  expect(Number.isInteger(duration)).toBe(true);
  expect(duration).toBeGreaterThanOrEqual(0);
}

beforeEach(() => {
  log = quiet();
});

afterEach(() => {
  log.mockRestore();
});

test("o monitoramento exige ativação explícita", async () => {
  const responses = await Promise.all(
    [undefined, "0", "true"].map((setting) => {
      const env = { ...bindings, ATLAS_MONITORING: setting };
      return worker.fetch(request(`/api/search?search=${marker}`), env);
    }),
  );

  const ids = new Set<string>();
  for (const response of responses) {
    expect(response.status).toBe(503);
    const id = (await response.json()).error.requestId;
    expect(id).toBe(response.headers.get("x-request-id"));
    expect(id).not.toBe(marker);
    ids.add(id);
  }

  expect(ids.size).toBe(responses.length);
  expect(log).not.toHaveBeenCalled();
});

test("o proxy correlaciona a falha sem registrar dados da requisição ou da exceção", async () => {
  const clock = spyOn(performance, "now").mockReturnValue(99.25);
  try {
    const env = {
      ...observed,
      API: {
        fetch: async () => {
          clock.mockReturnValue(111.75);
          throw new Error(marker);
        },
      },
    };
    const response = await worker.fetch(request(`/api/sync/${marker}`, "POST"), env);
    const error = (await response.json()).error;

    expect(response.status).toBe(503);
    expect(error.requestId).toBe(response.headers.get("x-request-id"));
    expect(JSON.stringify(error)).not.toContain(marker);
    expectIncident(response, "api_binding");
    expect(log.mock.lastCall?.[0].durationMs).toBe(13);
    expect(log).toHaveBeenCalledTimes(1);
  } finally {
    clock.mockRestore();
  }
});

test("falhas de arquivos mantêm o status e respeitam HEAD", async () => {
  const missing = new Response(null, { status: 404 });
  const busy = new Response(marker, { status: 502, headers: { "retry-after": "12" } });

  for (const response of [missing, busy]) {
    const env = {
      ...observed,
      ASSETS: {
        fetch: async (input: Request) => {
          expect(input.headers.get("x-request-id")).toBeNull();
          return response;
        },
      },
    };
    const received = await worker.fetch(request(`/fonts/${marker}.woff2`), env);

    if (response === missing) {
      expect(received).toBe(response);
      expect(log).not.toHaveBeenCalled();
    } else {
      expect(received.status).toBe(502);
      expect(received.headers.get("retry-after")).toBe("12");
      expect(await received.text()).toBe(marker);
      expectIncident(received, "asset_binding");
    }
  }

  const response = await worker.fetch(
    request(`/fonts/${marker}.woff2`, "HEAD"),
    observed,
  );

  expect(response.body).toBeNull();
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expectIncident(response, "asset_binding");
  expect(log).toHaveBeenCalledTimes(2);
});

test("o proxy preserva a resposta do backend e o SSR conserva o identificador da falha", async () => {
  const id = crypto.randomUUID();
  const documentId = crypto.randomUUID();
  const upstream = new Response(marker, {
    status: 502,
    headers: { "x-request-id": id, "retry-after": "8" },
  });
  const env = {
    ...observed,
    API: {
      fetch: async (input: Request) => {
        expect(input.headers.get("x-request-id")).toBeNull();
        if (input.method === "POST") {
          expect(await input.text()).toBe(marker);
          return upstream;
        }

        return new Response(null, {
          status: 502,
          headers: { "x-request-id": documentId },
        });
      },
    },
  };

  const direct = await worker.fetch(request("/api/sync", "POST"), env);
  expect(direct).toBe(upstream);
  expect(direct.headers.get("x-request-id")).toBe(id);
  expect(direct.headers.get("retry-after")).toBe("8");
  expect(await direct.text()).toBe(marker);

  const document = await worker.fetch(request("/busca?busca=texto"), env);
  expect(document.status).toBe(502);
  expect(document.headers.get("x-request-id")).toBe(documentId);
  expect(document.headers.get("content-type")).toContain("text/html");
  const body = await document.text();
  const link = /<a href="https:\/\/atlas\.example\/busca\?busca=texto"[^>]*>.*?<\/a>/su;
  expect(body.match(link)?.[0]).toContain(">Tentar novamente</strong>");

  expect(log).not.toHaveBeenCalled();
});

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
    expectIncident(response, category);
  }

  expect(log).toHaveBeenCalledTimes(3);
});

test("a falha ao consultar a sessão é correlacionada na capa restrita e em arquivos protegidos", async () => {
  const env = { ...observed, API: { fetch: async () => new Response(marker) } };
  const home = await worker.fetch(request("/"), env);
  expect(home.status).toBe(200);
  expectIncident(home, "ssr_data", 503);

  const docs = await worker.fetch(request("/api/docs", "HEAD"), env);
  expect(docs.status).toBe(503);
  expect(docs.body).toBeNull();
  expectIncident(docs, "ssr_data");

  const script = await worker.fetch(request("/sw.js"), observed);
  expect(script.status).toBe(503);
  expectIncident(script, "api_binding");
  expect(log).toHaveBeenCalledTimes(3);
});
