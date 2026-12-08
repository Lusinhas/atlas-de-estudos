import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { SearchPage } from "~/features/search";
import { search } from "~/features/search/data/model";

test("retains per-kind destinations for identically titled results", async () => {
  const data = {
    lessons: [{ id: "l", title: "Fusão", courseSlug: "fisica", urlSlug: "fusao" }],
    strategies: [{ id: "s", title: "Fusão", slug: "fundir" }],
    questions: [{ id: "q", statementPreview: "Fusão" }],
    essays: [{ id: "e", title: "Fusão" }],
  };
  const results = await search(
    "fusão",
    async (path) => {
      expect(new URL(path, "https://atlas.test").searchParams.get("search")).toBe(
        "fusão",
      );

      return Response.json(data);
    },
    3,
  );

  expect(results.map((item) => item.href)).toEqual([
    "/aulas/fisica/fusao",
    "/treinos/estrategias/fundir",
    "/questoes/q",
    "/redacoes/e",
  ]);
});

test("search cards keep exam credits and typeset math within a single link", async () => {
  const data = await search(
    "energia",
    async () =>
      Response.json({
        questions: [
          {
            id: "q",
            number: 4,
            exam: { institution: { shortName: "Fuvest" }, year: 2026 },
            statementPreview:
              "[Energia](/referencia) de [math]x^2[/math]. Aplique o resultado na fórmula.",
          },
        ],
      }),
    12,
  );
  const html = renderToStaticMarkup(
    createElement(SearchPage, { url: "https://atlas.test/busca?busca=energia", data }),
  );

  expect(html).toContain("<span>Fuvest 2026</span><span>Questão 4</span>");
  expect(html).toContain('href="/questoes/q"');
  expect(html).toContain('class="katex"');
  expect(html).not.toContain('href="/referencia"');
  expect(html).not.toContain("Aplique o resultado");
  expect(html).not.toContain("Ver todas as questões");
  expect(data[0].context).toEqual(["Fuvest 2026", "Questão 4"]);
});

test("retains the prompt after a quoted passage in a question preview", async () => {
  const statementPreview = "“O narrador chegou.” (2º parágrafo) Identifique o sujeito.";
  const [question] = await search(
    "narrador",
    async () => Response.json({ questions: [{ id: "q", statementPreview }] }),
    3,
  );

  expect(question.title).toBe(statementPreview);
});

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
