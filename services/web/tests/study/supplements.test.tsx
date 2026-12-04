import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";

import { LessonBody, lessonViews } from "../../src/pages/learn/reader";
import { readingViews } from "../../src/pages/learn/study";
import { study } from "./index";

test("the examples tab includes authored adaptations alongside the lesson activities", () => {
  const views = readingViews(lessonViews([]), study);
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <LessonBody parts={views.exemplos} assets={[]} />
    </MemoryRouter>,
  );

  expect(html).toContain("Observe a régua.");
  expect(html).toContain("Escala de um metro.");
  expect(html).toContain("Exemplo adaptado de vestibular");
  expect(html).not.toContain("Resumo das duas respostas.");
  expect(html).toContain('href="/questoes/questao"');
  expect(html).toContain("Arquivo público");
  expect(html).toContain("Uma marca vale um metro.");
  expect(html).toContain("Atlas escolar");
  expect(views.exemplos.at(-1)?.kind).toBe("references");
  expect(views.exercicios[0]).toMatchObject({ title: "Aplique na prova" });
});

test("laboratory sources join the bibliography once and retain earlier anchors", () => {
  const sections = [
    {
      kind: "references" as const,
      id: "fonte",
      aliases: ["antiga"],
      sources: [
        {
          type: "source" as const,
          text: "Atlas escolar",
          url: "https://example.org/escala",
        },
      ],
    },
  ];
  const views = readingViews(lessonViews(sections), study);

  expect(views.teoria.at(-1)).toMatchObject({
    id: "fonte",
    aliases: ["antiga"],
    sources: sections[0]?.sources,
  });
  expect(views.teoria).toContainEqual(
    expect.objectContaining({ title: "Conceitos da unidade" }),
  );
  expect(views.teoria).toContainEqual(
    expect.objectContaining({ title: "O assunto em detalhes" }),
  );
});
