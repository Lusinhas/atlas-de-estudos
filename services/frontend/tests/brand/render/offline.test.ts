import { afterEach, beforeEach, expect, test } from "bun:test";
import { siteCache } from "~/application/site";
import { brandIcons, readerPath } from "~/features/sync/worker/policy";
import { icon, mentions, origin, page } from "./fixture";

beforeEach(() => siteCache.purge(origin));
afterEach(() => siteCache.purge(origin));

test("o leitor sem rede guardado leva a marca e o ícone que o aparelho vai guardar", async () => {
  const { response, html } = await page(readerPath);

  expect(response.headers.get("x-atlas-offline")).toBe("public");
  expect(html).toContain('<span class="brand"><img src="/api/site/icon/c0ffee.png"');
  expect(html).toContain('<span class="brand-name">Cursinho</span>');
  expect(brandIcons(html)).toEqual([icon.url]);
  expect(mentions(html)).toEqual([]);
});

test("as aulas baixadas não apontam para si mesmas e o leitor de uma aula volta à lista", async () => {
  const library = await page(readerPath);
  const lesson = await page(`${readerPath}?aula=geo`);

  expect(library.html).toContain('<h1 id="nb-library-title">Aulas baixadas</h1>');
  expect(library.html).toContain("Consultando as aulas deste aparelho…");
  expect(library.html).not.toContain("Aulas baixadas</a>");
  expect(lesson.html).toContain("Aulas baixadas</a>");
  expect(lesson.html).toContain("Abrindo aula…");
});
