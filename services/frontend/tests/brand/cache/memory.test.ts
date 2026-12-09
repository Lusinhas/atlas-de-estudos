import { expect, test } from "bun:test";
import { SiteCache } from "~/application/site";
import { defaultSite } from "~/ui/brand";
import { backend, Edge, edgeCache, origin, stored } from "./fixture";

test("lê a identidade uma vez e serve as páginas seguintes da memória", async () => {
  let now = 0;
  const api = backend(() => Response.json(stored));
  const cache = new SiteCache(edgeCache(), () => now);

  expect(await cache.read(api.runtime, origin)).toEqual(stored);
  now = 9_999;
  await cache.read(api.runtime, origin);
  expect(api.requests).toHaveLength(1);
  now = 10_001;
  await cache.read(api.runtime, origin);
  expect(api.requests).toHaveLength(2);

  const [request] = api.requests;
  expect(new URL(request.url).pathname).toBe("/api/site");
  expect(request.headers.get("cookie")).toBeNull();
});

test("divide a cópia pelo cache da borda entre isolados por 60 segundos", async () => {
  const edge = new Edge();
  const first = backend(() => Response.json(stored));
  const second = backend(() => new Response(null, { status: 503 }));

  await new SiteCache(edgeCache(edge)).read(first.runtime, origin);
  const copy = edge.entries.get(`${origin}/__atlas/site`);

  expect(copy?.headers.get("cache-control")).toBe("public, max-age=60");
  expect(await new SiteCache(edgeCache(edge)).read(second.runtime, origin)).toEqual(
    stored,
  );
  expect(second.requests).toHaveLength(0);
});

test("uma leitura presa de outro pedido não prende as páginas seguintes", async () => {
  const stuck = backend(() => new Promise<Response>(() => {}));
  const healthy = backend(() => Response.json(stored));
  const cache = new SiteCache(edgeCache());
  const first = cache.read(stuck.runtime, origin);

  expect(await cache.read(healthy.runtime, origin)).toEqual(stored);
  expect(stuck.requests).toHaveLength(1);
  expect(healthy.requests).toHaveLength(1);
  void first;
});

test("conserva a última identidade quando a API falha e usa o padrão sem histórico", async () => {
  let now = 0;
  let healthy = true;
  const api = backend(() =>
    healthy ? Response.json(stored) : new Response("falha", { status: 503 }),
  );
  const cache = new SiteCache(edgeCache(), () => now);
  const empty = backend(() => new Response("{", { status: 200 }));

  await cache.read(api.runtime, origin);
  healthy = false;
  now = 20_000;
  expect(await cache.read(api.runtime, origin)).toEqual(stored);
  expect(await new SiteCache(edgeCache()).read(empty.runtime, origin)).toEqual(
    defaultSite,
  );
});
