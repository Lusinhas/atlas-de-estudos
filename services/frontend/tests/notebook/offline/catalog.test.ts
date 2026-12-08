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

test("quem entrou encontra a biblioteca sem rede na página de configurações", () => {
  const [visitor, student] = [true, false].map((guest) =>
    renderToStaticMarkup(createElement(Offline, { initial: [], guest })),
  );

  expect(visitor).toContain('class="masthead"');
  expect(visitor).not.toContain("settings-page");
  expect(student).toContain('class="wrap page settings-page"');
  expect(student).toContain("<h1>Estudar sem rede</h1>");
  expect(student).not.toContain("Ferramentas do caderno");
});
