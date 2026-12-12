import { afterEach, beforeEach, expect, test } from "bun:test";
import worker from "~/application/server";
import { manifestOf, siteCache } from "~/application/site";
import { defaultSite, parseSite } from "~/ui/brand";
import { bindings } from "../../support/requests";

const origin = "https://atlas.test";
const icon = { key: "f00d", url: "/api/site/icon/f00d.png", width: 384, height: 384 };
const custom = parseSite({
  name: "Cursinho Popular",
  shortName: "Cursinho",
  icon,
  version: "9",
});

beforeEach(() => siteCache.purge(origin));
afterEach(() => siteCache.purge(origin));

function host(identity: () => object) {
  const calls: string[] = [];
  const API = {
    async fetch(request: Request) {
      const path = new URL(request.url).pathname;
      calls.push(`${request.method} ${path}`);

      return path === "/api/site" ? Response.json(identity()) : Response.json({});
    },
  };
  const send = (path: string, method = "GET") =>
    worker.fetch(new Request(new URL(path, origin), { method }), { ...bindings, API });

  return { calls, send };
}

test("o manifesto padrão traz o nome do Atlas e os ícones do pacote", () => {
  expect(manifestOf(defaultSite)).toMatchObject({
    name: "Atlas de Estudos",
    short_name: "Atlas",
    start_url: "/",
    display: "standalone",
    icons: [
      { src: "/brand/192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/512.png", sizes: "512x512", type: "image/png" },
      { src: "/favicon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  });
});

test("o manifesto personalizado usa o nome e o ícone enviados", () => {
  expect(manifestOf(custom)).toMatchObject({
    name: "Cursinho Popular",
    short_name: "Cursinho",
    icons: [{ src: icon.url, sizes: "384x384" }],
  });
});

test("o Worker serve o manifesto da identidade com cache público curto", async () => {
  const site = host(() => custom);
  const response = await site.send("/manifest.webmanifest?v=9");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toBe(
    "application/manifest+json; charset=utf-8",
  );
  expect(response.headers.get("cache-control")).toBe("public, max-age=300");
  expect(await response.json()).toMatchObject({ name: "Cursinho Popular" });

  const head = await site.send("/manifest.webmanifest", "HEAD");
  expect(await head.text()).toBe("");

  const stale = await site.send("/manifest.webmanifest?v=antiga");
  expect(stale.headers.get("cache-control")).toBe("no-store");
});

test("o Worker esquece a identidade guardada depois de uma gravação aceita", async () => {
  let current: object = custom;
  const site = host(() => current);
  const name = async () =>
    (await (await site.send("/manifest.webmanifest")).json()).name;

  expect(await name()).toBe("Cursinho Popular");
  current = { ...custom, name: "Escola Aberta" };
  expect(await name()).toBe("Cursinho Popular");

  expect((await site.send("/api/admin/site", "PATCH")).status).toBe(200);
  expect(await name()).toBe("Escola Aberta");
  expect(site.calls.filter((call) => call === "GET /api/site")).toHaveLength(2);
});
