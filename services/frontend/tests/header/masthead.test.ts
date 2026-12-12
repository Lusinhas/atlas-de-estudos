import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PageHeader } from "~/ui/page";

function meta(items: string[]) {
  const header = createElement(PageHeader, { title: "Resultado", meta: items });

  return renderToStaticMarkup(header);
}

test("destaca o valor de um rótulo e o número que abre o dado", () => {
  const markup = meta(["Tempo total: 00:01", "3 de 10 corretas"]);

  expect(markup).toContain("<span>Tempo total: <strong>00:01</strong></span>");
  expect(markup).toContain("<span><strong>3</strong> de 10 corretas</span>");
});

test("não parte um horário nos dois-pontos quando não há rótulo", () => {
  const markup = meta(["Tempo total 00:01", "Atualizado às 14:30"]);

  expect(markup).toContain("<span>Tempo total 00:01</span>");
  expect(markup).toContain("<span>Atualizado às 14:30</span>");
  expect(markup).not.toContain("<strong>");
});
