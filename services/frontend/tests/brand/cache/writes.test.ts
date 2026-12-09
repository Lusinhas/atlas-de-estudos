import { expect, test } from "bun:test";
import { SiteCache } from "~/application/site";
import { backend, Edge, edgeCache, origin, stored } from "./fixture";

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
