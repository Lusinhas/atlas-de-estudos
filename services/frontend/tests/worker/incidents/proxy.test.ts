import { expect, test } from "bun:test";
import worker from "~/application/server";
import { marker, observed, request } from "../../support/requests";
import { Incidents } from "./fixture";

const incidents = new Incidents();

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

  expect(incidents.log).not.toHaveBeenCalled();
});
