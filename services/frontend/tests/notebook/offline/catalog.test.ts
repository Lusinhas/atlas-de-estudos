import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Offline, readCatalog } from "~/features/notebook/screens/offline";

test("preserva a biblioteca do aparelho quando o catálogo está indisponível", async () => {
  const { items } = await readCatalog(async () => new Response(null, { status: 503 }));
  const page = renderToStaticMarkup(createElement(Offline, { initial: items }));

  expect(page).toContain("Neste aparelho");
  expect(page).toContain("Tentar novamente");
  expect(page).toContain("Não foi possível consultar o catálogo de conjuntos.");
});
