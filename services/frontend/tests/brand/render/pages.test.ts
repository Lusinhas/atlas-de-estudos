import { afterEach, beforeEach, expect, test } from "bun:test";
import { siteCache } from "~/application/site";
import { icon, mentions, origin, page } from "./fixture";

beforeEach(() => siteCache.purge(origin));
afterEach(() => siteCache.purge(origin));

test("o HTML sem JavaScript do Início já mostra o nome e o ícone configurados", async () => {
  const { html } = await page("/");

  expect(html).toContain(
    "<title>Cursinho Popular da Vila · Aulas, questões e provas de vestibular</title>",
  );
  expect(html).toContain(
    '<meta name="application-name" content="Cursinho Popular da Vila"/>',
  );
  expect(html).toContain(`<link rel="icon" href="${icon.url}"/>`);
  expect(html).toContain(`<link rel="apple-touch-icon" href="${icon.url}"/>`);
  expect(html).toContain('<link rel="manifest" href="/manifest.webmanifest?v=4"/>');
  expect(html).toContain('aria-label="Cursinho Popular da Vila, início"');
  expect(html).toContain('<span class="brand-name">Cursinho</span>');
  expect(html).toContain('aria-label="Buscar no Cursinho"');
  expect(html).toContain("Conhecer o Cursinho");
  expect(html).toContain("Sobre o Cursinho");
  expect(html).toContain(
    "Quem criou as ilustrações, as fontes e os ícones do Cursinho?",
  );
  expect(mentions(html)).toEqual([]);
});

test("a entrada, a página ausente e a documentação usam a identidade configurada", async () => {
  const entry = await page("/entrar");
  const missing = await page("/endereco-que-nao-existe");
  const docs = await page("/api/docs");

  expect(entry.html).toContain(
    "<title>Entrar no Cursinho · Cursinho Popular da Vila</title>",
  );
  expect(entry.html).toContain("Use o e-mail e a senha da sua conta do Cursinho.");
  expect(missing.response.status).toBe(404);
  expect(missing.html).toContain(
    "<title>Página não encontrada · Cursinho Popular da Vila</title>",
  );
  expect(missing.html).toContain(
    "Este endereço não corresponde a uma página do Cursinho.",
  );
  expect(docs.html).toContain(
    "<title>Documentação da API · Cursinho Popular da Vila</title>",
  );
  expect(docs.html).toContain('aria-label="Cursinho Popular da Vila, início"');
  expect(docs.response.headers.get("content-security-policy")).toContain(
    "manifest-src 'self'",
  );

  for (const { html } of [entry, missing, docs]) {
    expect(mentions(html)).toEqual([]);
  }
});
