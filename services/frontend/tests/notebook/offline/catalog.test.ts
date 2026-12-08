import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Offline, readCatalog } from "~/features/offline/library";

test("preserva a biblioteca do aparelho quando o catálogo está indisponível", async () => {
  const { items } = await readCatalog(async () => new Response(null, { status: 503 }));
  const page = renderToStaticMarkup(
    createElement(Offline, { initial: items, guest: true }),
  );

  expect(page).toContain("Neste aparelho");
  expect(page).toContain("Tentar novamente");
  expect(page).toContain("Não foi possível consultar o catálogo de conjuntos.");
});

test("quem entrou encontra a biblioteca sem rede nas abas do caderno", () => {
  const [visitor, student] = [true, false].map((guest) =>
    renderToStaticMarkup(createElement(Offline, { initial: [], guest })),
  );

  expect(visitor).not.toContain("Ferramentas do caderno");
  expect(student).toContain('aria-label="Ferramentas do caderno"');
  expect(student).toContain('href="/caderno/sem-rede" aria-current="page"');
});
