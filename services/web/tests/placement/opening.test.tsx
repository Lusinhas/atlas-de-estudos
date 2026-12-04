import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { LessonBody } from "../../src/pages/learn/reader";
import { body, head, views } from "./index";

test("the opening keeps its diagram, reasoning, glossary and old anchors together", () => {
  const selected = views([
    head("Primeiro olhar", "olhar"),
    body("Um mapa mostra a nascente."),
    { type: "formula", tex: "a+b", display: true },
    { type: "list", ordered: true, items: ["Siga o rio."] },
    head("Nascente", "termo", 3),
    body("Lugar em que o rio começa."),
    body("A nascente pode ser difusa."),
  ]);
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <LessonBody parts={selected.exemplos} assets={[]} />
    </MemoryRouter>,
  );

  expect(selected.teoria).toHaveLength(0);
  expect(html).toContain('id="olhar"');
  expect(html).toContain('id="termo"');
  expect(html).toContain("a+b");
  expect(html).toContain("Siga o rio.");
  expect(html).toContain("A nascente pode ser difusa.");
});
