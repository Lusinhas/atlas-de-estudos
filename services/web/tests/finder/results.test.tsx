import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { StaticRouter } from "react-router";

import { SearchSections } from "../../src/pages/search/sections";
import { searchPath, suggestions } from "../../src/shell/search/catalog";
import Popup from "../../src/shell/search/panel";
import { catalog } from "./index";

test("search options expose canonical links, roles and source details", () => {
  const items = suggestions(catalog);
  const html = renderToStaticMarkup(
    <StaticRouter location="/">
      <Popup
        id="matches"
        open
        matches={{ status: "ready", items }}
        selected={1}
        term="escala"
        dismiss={() => {}}
      />
    </StaticRouter>,
  );

  expect(items.map((item) => item.category)).toEqual([
    "Aula",
    "Questão 12",
    "Proposta de redação",
  ]);
  expect(items[0]?.href).toBe("/aulas/geografia/escala-dos-mapas");
  expect(items[1]?.href).toBe(`/questoes/${catalog.questions[0]?.id}`);
  expect(items[2]?.href).toBe(`/redacoes/${catalog.essays[0]?.id}`);
  expect(html).toContain('role="listbox"');
  expect(html).toContain('id="matches-1" role="option" aria-selected="true"');
  expect(html).toContain("Ver todos os resultados");
  expect(html).toContain("Enem · 2026");
  expect(searchPath("física & ação")).toBe(
    "/busca?busca=f%C3%ADsica+%26+a%C3%A7%C3%A3o",
  );
});

test("exam intent prioritizes matching questions and links to the complete question list", () => {
  const first = catalog.questions[0];

  if (!first) {
    throw new Error("Missing question fixture");
  }

  const exam = {
    ...catalog,
    query: "unesp 2027",
    intent: "questions" as const,
    questions: Array.from({ length: 12 }, (_, i) => ({
      ...first,
      id: crypto.randomUUID(),
      number: i + 1,
    })),
  };
  const html = renderToStaticMarkup(
    <StaticRouter location="/busca">
      <SearchSections results={exam} />
    </StaticRouter>,
  );

  expect(suggestions(exam)[0]?.category).toBe("Questão 1");
  expect(html.indexOf("<h2>Questões")).toBeLessThan(html.indexOf("<h2>Aulas"));
  expect(html).toContain('class="results searchQuestions"');
  expect(html).toContain("Enem · 2026 · Questão 12");
  expect(html).toContain('href="/questoes?busca=unesp+2027"');
  expect(html).toContain("Ver todas as questões");
});
