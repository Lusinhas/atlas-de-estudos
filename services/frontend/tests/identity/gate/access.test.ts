import { afterEach, beforeEach, expect, test } from "bun:test";
import { siteCache } from "~/application/site";
import { destination } from "~/features/identity/session";
import { guest, host, identity, origin } from "./fixture";

beforeEach(async () => {
  await siteCache.purge(origin);
  await host(guest, { "/api/site": identity }).get("/");
});

afterEach(() => siteCache.purge(origin));

test("somente o Início anônimo renderiza HTML no modo obrigatório", async () => {
  const site = host(guest);
  const home = await site.get("/");
  const html = await home.text();
  expect(html).toContain("Preparação para o");
  expect(html).toContain("Conhecer o Atlas");
  expect(html).toContain("O cadastro está fechado");
  expect(html).not.toContain("O cadastro está aberto");
  expect(html).not.toContain('type="password"');
  expect(html).toContain('href="/?conta=entrar"');
  expect(await (await site.get("/?conta=entrar")).text()).toContain("Entrar no Atlas");
  const paths = [
    "/aulas",
    "/busca",
    "/provas",
    "/caderno",
    "/admin",
    "/api/docs",
    "/api/docs/",
    "/api/docs/swagger-ui.css",
    "/aulas/estrategias-de-prova",
    "/desconhecido.html",
    "/caderno/sem-rede/leitor.html",
    "/entrar",
    "/cadastro",
    "/conta",
    "/verificar-email",
  ];
  for (const path of paths) {
    const response = await site.get(path);

    expect(response.status).toBe(303);
    expect(response.headers.get("location")).toMatch(
      path === "/verificar-email"
        ? /^\/\?conta=verificar/
        : /^\/\?acesso=(entrar|cadastro)/,
    );
    expect(response.headers.get("cache-control")).toContain("no-store");
    expect(response.headers.get("vary")).toBe("Cookie");
    expect(await response.text()).toBe("");
  }

  expect((await site.get("/sw.js")).status).toBe(403);
  expect(new Set(site.requests.map(({ path }) => path))).toEqual(
    new Set(["/api/student/session"]),
  );
});

test("retorna ao caderno da prova sem guardar buscas, tokens nem endereços externos", async () => {
  const origin = "https://atlas.test";
  const site = host(guest);
  const response = await site.get(
    "/questoes/item?examId=simulado-2026&page=2&token=privado&busca=texto",
  );
  const login = new URL(response.headers.get("location") ?? "", origin);

  expect(destination(login)).toBe("/questoes/item?examId=simulado-2026&page=2");
  expect(login.href).not.toMatch(/privado|texto/);
  for (const next of [
    "//externo.test",
    "/admin",
    "/%2fexterno.test",
    "/conta",
    "https://x.test",
  ]) {
    login.searchParams.set("next", next);
    expect(destination(login)).toBe("/conta");
  }
});
