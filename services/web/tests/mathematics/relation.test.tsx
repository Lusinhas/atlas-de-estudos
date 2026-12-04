import { expect, test } from "bun:test";
import type { ContentBlock, FormulaRelationDto } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import {
  Contents,
  LessonBody,
  lessonViews,
  outline,
} from "../../src/pages/learn/reader";
import { readingViews } from "../../src/pages/learn/study";

const relation: FormulaRelationDto = {
  tex: "n=\\frac{m}{M}",
  spoken: "A quantidade de matéria é a massa dividida pela massa molar.",
  terms: [["n", "quantidade de matéria em mol"]],
  interpretation: "Nove gramas de água correspondem a cerca de meio mol.",
  sources: [
    ["OpenStax · Chemistry 2e", "https://openstax.org/details/books/chemistry-2e"],
  ],
};

const blocks: ContentBlock[] = [
  { type: "heading", level: 3, text: "Relação", id: "relacao" },
  { type: "paragraph", role: "body", text: relation.spoken },
  { type: "table", headers: ["Termo", "Significado"], rows: relation.terms },
  { type: "paragraph", role: "body", text: relation.interpretation },
  { type: "paragraph", role: "body", text: "Outras substâncias." },
];

test("an imported relation restores the expression at its original reading position", () => {
  const views = readingViews(lessonViews(outline(blocks)), {
    formulaRelation: relation,
    examples: [],
    guided: null,
    concept: null,
    unit: null,
  });
  const body = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);
  const toc = renderToStaticMarkup(<Contents parts={views.teoria} />);

  expect(body).toContain('id="relacao"');
  expect(body).toContain("Leia a relação");
  expect(body).toContain("application/x-tex");
  expect(body).toContain(relation.tex);
  expect(body.split(relation.spoken)).toHaveLength(2);
  expect(body.split(relation.interpretation)).toHaveLength(2);
  expect(body).toContain("<dd>quantidade de matéria em mol</dd>");
  expect(body).not.toContain("<table");
  expect(body.indexOf("Outras substâncias.")).toBeGreaterThan(
    body.indexOf("</figure>"),
  );
  expect(toc).toContain('href="#leia-a-relacao"');
  expect(
    body.split('href="https://openstax.org/details/books/chemistry-2e"'),
  ).toHaveLength(2);
  expect(body.indexOf("OpenStax")).toBeGreaterThan(body.indexOf("Fontes da aula"));
});

test("a lesson without relation metadata retains its original text and terms table", () => {
  const views = readingViews(lessonViews(outline(blocks)));
  const body = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);

  expect(body).toContain(relation.spoken);
  expect(body).toContain("<table");
  expect(body).toContain("Outras substâncias.");
  expect(body).not.toContain("Leia a relação");
});
