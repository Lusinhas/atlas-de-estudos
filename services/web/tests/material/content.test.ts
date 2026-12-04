import { expect, test } from "bun:test";

import { renderMaterial } from "./index";

test("prose escapes raw elements from the collection", () => {
  const html = renderMaterial({
    type: "paragraph",
    role: "body",
    text: "<mark>Texto do acervo</mark>",
  });

  expect(html).toContain("&lt;mark&gt;Texto do acervo&lt;/mark&gt;");
  expect(html).not.toContain("<mark>");
});

test("mathematical notation renders without enabling trusted KaTeX commands", () => {
  const html = renderMaterial(
    { type: "formula", tex: "a^2+b^2=c^2", display: true },
    { type: "formula", tex: "\\href{https://example.org}{leia}", display: false },
  );

  expect(html).toContain('class="katex"');
  expect(html).not.toContain("<a ");
});
