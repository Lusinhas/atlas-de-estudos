import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";

import { BookletFinder } from "../../src/pages/practice/concordance";
import { record } from "./index";

test("the finder opens on demand and starts without an answer or question link", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <BookletFinder map={record} />
    </MemoryRouter>,
  );

  expect(html).toContain("Localizar no meu caderno");
  expect(html).toContain("Versão do caderno");
  expect(html).toContain("Número impresso");
  expect(html).toContain(record.source);
  expect(html).toContain('role="status"');
  expect(html).not.toMatch(/<details[^>]*\sopen/u);
  expect(html).not.toContain("/questoes/");
});
