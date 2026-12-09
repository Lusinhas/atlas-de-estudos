import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { loadSearch, SearchPage } from "~/features/search";
import { search } from "~/features/search/data/model";

test("o resultado desenha as reticências publicadas e conserva a expressão matemática", async () => {
  const data = await search(
    "sequência",
    async () =>
      Response.json({
        questions: [{ id: "p", statementPreview: "Calcule [math]1+\\cdots+n[/math]." }],
      }),
    1,
  );
  const html = renderToStaticMarkup(
    createElement(SearchPage, { url: "https://atlas.test/busca?busca=n", data }),
  );

  expect(html).toContain('<span class="minner">…</span>');
  expect(html).toContain(
    '<annotation encoding="application/x-tex">1+\\cdots+n</annotation>',
  );
  expect(html).toContain("<mo>⋯</mo>");
});

test("names the areas from the search response without reading the catalog", async () => {
  const calls: string[] = [];
  const area = { slug: "natureza", name: "Ciências da Natureza" };
  const results = await loadSearch(
    new URL("https://atlas.test/busca?busca=calor"),
    async (path) => {
      calls.push(new URL(path, "https://atlas.test").pathname);

      return Response.json({
        lessons: [
          { id: "l", title: "Calor", courseSlug: "fisica", urlSlug: "calor", area },
        ],
        questions: [
          { id: "q", statementPreview: "Calor", subject: { area: "natureza" }, area },
        ],
        strategies: [],
        essays: [],
      });
    },
  );

  expect(calls).toEqual(["/api/search"]);
  expect(results.map((item) => item.area)).toEqual([area, area]);
});
