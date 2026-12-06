import { expect, test } from "bun:test";
import {
  isPublicRead,
  PublicFiles,
  production,
  publicUrl,
} from "~/appearance/hosting/resources";
import { PublicCatalog } from "./catalog";

function request(path: string, method = "GET") {
  const session = crypto.randomUUID();

  return new Request(new URL(path, "http://127.0.0.1"), {
    method,
    headers: { Cookie: `session=${session}`, Authorization: session },
  });
}

test("o contrato publicado recebe só a leitura pública autorizada", async () => {
  const calls: string[] = [];
  const catalog = new PublicCatalog(async (url, init) => {
    calls.push(url);
    expect(init.method).toBe("GET");
    expect(init.credentials).toBe("omit");
    expect(init.redirect).toBe("error");
    expect([...new Headers(init.headers).keys()]).toEqual(["accept"]);

    if (url.endsWith("/api/lessons?pageSize=1")) {
      return Response.json({}, { status: 404 });
    }

    return Response.json({ items: [] }, { headers: { "set-cookie": "discard=test" } });
  });

  const renamed = request("/api/search?search=hist%C3%B3ria&limit=12");
  const result = await catalog.read(renamed);

  expect(await result.json()).toEqual({ items: [] });
  expect(result.headers.has("set-cookie")).toBe(false);
  await catalog.read(renamed);
  expect(calls).toEqual([
    `${production}/api/lessons?pageSize=1`,
    `${production}/api/aulas?porPagina=1`,
    `${production}/api/busca?busca=hist%C3%B3ria&limite=12`,
  ]);
});

test("métodos mutantes, recursos privados e consultas alheias não geram tráfego", async () => {
  const calls: string[] = [];
  const catalog = new PublicCatalog(async (url) => {
    calls.push(url);

    return Response.json({});
  });

  for (const path of [
    "/api/admin/session",
    "/api/student/session?account=someone",
    "/api/sync/pull",
    "/api/courses/matematica?token=local",
    "/api/lessons/%2Fadmin",
    "/api/assets/media/desconhecida.png",
  ]) {
    expect((await catalog.read(request(path))).status).toBe(403);
  }

  expect((await catalog.read(request("/api/lessons", "POST"))).status).toBe(405);
  const anonymous = await catalog.read(request("/api/student/session"));
  expect(await anonymous.json()).toMatchObject({
    authenticated: false,
    accessRequired: false,
    registrationOpen: false,
  });
  expect(calls).toEqual([]);
});

test("uma imagem só é lida se vier do acervo, no próprio Atlas", async () => {
  const asset = { key: "media/capa.png", url: "/api/assets/media/capa.png" };
  const catalog = new PublicCatalog(async (url) => {
    if (url.includes("/api/lessons?")) {
      return Response.json({ items: [] });
    }

    if (url.endsWith(asset.url)) {
      return new Response(new Uint8Array([137, 80]), {
        headers: { "content-type": "image/png" },
      });
    }

    return Response.json({
      assets: [asset, { key: "media/fora.png", url: "https://example.org/fora.png" }],
    });
  });

  expect((await catalog.read(request("/api/essays/tema"))).status).toBe(200);

  const image = await catalog.read(request(asset.url));
  expect(image.headers.get("content-type")).toBe("image/png");
  expect(await image.arrayBuffer()).toHaveLength(2);
  expect((await catalog.read(request("/api/assets/media/fora.png"))).status).toBe(403);
});

test("o navegador reconhece as duas versões das leituras públicas", () => {
  const allowed = (path: string) => isPublicRead(new URL(path, production));

  expect(allowed("/api/search?search=história&limit=12")).toBe(true);
  expect(allowed("/api/busca?busca=história&limite=12")).toBe(true);
  expect(allowed("/api/acervo/midia/b341a1b68811f8cf0ab8657d.png")).toBe(true);
  expect(allowed("/api/busca?busca=história&token=local")).toBe(false);
  expect(allowed("/api/painel")).toBe(false);
});

test("traduz os filtros do acervo de acordo com a coleção e mantém combinações", () => {
  const translate = (path: string) => publicUrl(new URL(path, production), true);
  expect(
    translate("/api/lessons?areas=matematica&course=matematica&kinds=base")?.search,
  ).toBe("?area=matematica&curso=matematica&tipos=base");
  expect(
    translate("/api/questions?areas=humanas&sort=oldest&hasSolution=true")?.search,
  ).toBe("?areas=humanas&ordem=antigas&comResolucao=1");
  expect(translate("/api/exams?institutions=afa&institutions=enem")?.search).toBe(
    "?instituicoes=afa&instituicoes=enem",
  );
  expect(translate("/api/questions?course=matematica")).toBeNull();
  expect(translate("/api/lessons?token=Atlas")).toBeNull();
});

test("repete uma leitura pública transitória e conserva erros de acesso", async () => {
  const status = [502, 200, 403];
  const files = new PublicFiles(async () => {
    const next = status.shift();
    return Response.json({ items: [] }, { status: next });
  });
  expect((await files.get(`${production}/api/aulas`)).status).toBe(200);
  await expect(files.get(`${production}/api/provas`)).rejects.toThrow("HTTP 403");
  expect(status).toHaveLength(0);
});
