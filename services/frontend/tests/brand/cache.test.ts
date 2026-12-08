import { expect, test } from "bun:test";
import { SiteCache } from "~/application/site";
import { WorkerRuntime } from "~/application/worker";
import { defaultSite } from "~/ui/brand";

const origin = "https://atlas.test";
const stored = {
  name: "Cursinho Popular",
  shortName: "Cursinho",
  icon: null,
  version: "3",
};

class Edge {
  readonly entries = new Map<string, Response>();

  async match(key: string) {
    return this.entries.get(key)?.clone();
  }

  async put(key: string, response: Response) {
    this.entries.set(key, response);
  }

  async delete(key: string) {
    return this.entries.delete(key);
  }
}

function backend(reply: () => Response | Promise<Response>) {
  const requests: Request[] = [];
  const API = {
    async fetch(request: Request) {
      requests.push(request);

      return reply();
    },
  };

  return { requests, runtime: new WorkerRuntime({ API, ASSETS: API }) };
}

function edgeCache(edge?: Edge) {
  return () => edge as unknown as Cache | undefined;
}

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

test("uma gravação aceita adota na memória e na borda a identidade devolvida", async () => {
  const edge = new Edge();
  const api = backend(() => Response.json(stored));
  const cache = new SiteCache(edgeCache(edge));
  const patch = new Request(`${origin}/api/admin/site`, { method: "PATCH" });
  const renamed = { ...stored, name: "Escola Aberta", version: "4", updatedBy: "id" };

  await cache.read(api.runtime, origin);
  await cache.observe(patch, new Response(null, { status: 400 }));
  await cache.observe(new Request(`${origin}/api/admin/site`), Response.json(renamed));
  await cache.observe(
    new Request(`${origin}/api/admin/sections`, { method: "PATCH" }),
    Response.json(renamed),
  );
  expect((await cache.read(api.runtime, origin)).name).toBe(stored.name);

  const response = Response.json(renamed);
  await cache.observe(patch, response);
  expect(await response.json()).toEqual(renamed);
  expect(await cache.read(api.runtime, origin)).toEqual({
    ...stored,
    name: "Escola Aberta",
    version: "4",
  });
  expect(await (await edge.match(`${origin}/__atlas/site`))?.json()).toMatchObject({
    name: "Escola Aberta",
  });
  expect(api.requests).toHaveLength(1);
});

test("uma gravação sem a identidade completa só descarta as cópias", async () => {
  const edge = new Edge();
  const api = backend(() => Response.json(stored));
  const cache = new SiteCache(edgeCache(edge));
  const patch = new Request(`${origin}/api/admin/site`, { method: "PATCH" });

  await cache.read(api.runtime, origin);
  await cache.observe(patch, Response.json({ ok: true }));
  expect(edge.entries.size).toBe(0);
  await cache.read(api.runtime, origin);
  expect(api.requests).toHaveLength(2);
});

test("uma gravação durante a cópia da borda não deixa o nome antigo guardado", async () => {
  const edge = new Edge();
  const api = backend(() => Response.json(stored));
  const cache = new SiteCache(edgeCache(edge));
  const renamed = { ...stored, name: "Escola Aberta", version: "4" };
  const put = edge.put.bind(edge);

  edge.put = async (key, response) => {
    edge.put = put;
    await cache.observe(
      new Request(`${origin}/api/admin/site`, { method: "PATCH" }),
      Response.json(renamed),
    );
    await put(key, response);
  };

  expect((await cache.read(api.runtime, origin)).name).toBe(stored.name);
  expect(await (await edge.match(`${origin}/__atlas/site`))?.json()).toMatchObject({
    name: "Escola Aberta",
  });
  expect((await cache.read(api.runtime, origin)).name).toBe("Escola Aberta");
});

test("uma leitura iniciada antes da gravação não guarda o nome antigo", async () => {
  const edge = new Edge();
  let release = (_: Response) => {};
  const late = new Promise<Response>((resolve) => {
    release = resolve;
  });
  const api = backend(() => late);
  const cache = new SiteCache(edgeCache(edge));
  const pending = cache.read(api.runtime, origin);

  await Bun.sleep(0);
  await cache.purge(origin);
  release(Response.json(stored));

  expect(await pending).toEqual(stored);
  expect(edge.entries.size).toBe(0);
  const fresh = backend(() => Response.json({ ...stored, name: "Escola Nova" }));
  expect((await cache.read(fresh.runtime, origin)).name).toBe("Escola Nova");
});
