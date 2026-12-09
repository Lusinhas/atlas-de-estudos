import { expect, spyOn, test } from "bun:test";
import worker from "~/application/server";
import { bindings, marker, observed, request } from "../../support/requests";
import { Incidents } from "./fixture";

const incidents = new Incidents();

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
  expect(incidents.log).not.toHaveBeenCalled();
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
    incidents.expect(response, "api_binding");
    expect(incidents.log.mock.lastCall?.[0].durationMs).toBe(13);
    expect(incidents.log).toHaveBeenCalledTimes(1);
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
      expect(incidents.log).not.toHaveBeenCalled();
    } else {
      expect(received.status).toBe(502);
      expect(received.headers.get("retry-after")).toBe("12");
      expect(await received.text()).toBe(marker);
      incidents.expect(received, "asset_binding");
    }
  }

  const response = await worker.fetch(
    request(`/fonts/${marker}.woff2`, "HEAD"),
    observed,
  );

  expect(response.body).toBeNull();
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  incidents.expect(response, "asset_binding");
  expect(incidents.log).toHaveBeenCalledTimes(2);
});
