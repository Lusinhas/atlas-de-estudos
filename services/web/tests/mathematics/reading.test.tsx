import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";

test("a reference table has a heading, introduction and accessible row labels", () => {
  const parts = outline([
    { type: "paragraph", role: "body", text: "Compare estas medidas." },
    {
      type: "table",
      caption: "Frações de um metro",
      headers: ["Situação", "Medida"],
      rows: [["Uma parte", "25 cm"]],
    },
  ]);
  const html = renderToStaticMarkup(<LessonBody parts={parts} assets={[]} />);

  expect(html).toMatch(/Frações de um metro<\/h4><p>Compare estas medidas\.<\/p>/);
  expect(html).toContain("<table aria-labelledby=");
  expect(html).toContain('<th scope="row">Uma parte</th>');
});

test("citation notes move out of the reading and legacy algebra renders with MathML", () => {
  const views = lessonViews(
    outline([
      { type: "list", ordered: true, items: ["2 \\times 4=8"] },
      { type: "paragraph", role: "note", text: "Portal · Números" },
      { type: "source", text: "Portal · Números", url: "https://example.org/fracoes" },
    ]),
  );
  const html = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);

  expect(html).not.toContain('class="paragraph note"');
  expect(html).toContain('href="https://example.org/fracoes"');
  expect(html).toContain("<math");
});

test("a concept check after an additional reading has its own exercise", () => {
  const parts = outline([
    { type: "heading", level: 3, text: "Dízimas" },
    { type: "paragraph", role: "body", text: "Seja x o número periódico." },
    { type: "source", text: "Obra", url: "https://example.org/leitura" },
    { type: "paragraph", role: "question", text: "Qual é o inteiro?" },
    { type: "callout", tone: "success", title: "Resposta", text: "A pizza." },
  ]);
  const views = lessonViews(parts);

  expect(views.teoria[0]).toMatchObject({
    title: "Dízimas",
    blocks: [{ type: "paragraph", role: "body", text: "Seja x o número periódico." }],
  });
  expect(views.teoria).not.toContainEqual(
    expect.objectContaining({ title: "Pratique" }),
  );
  expect(views.exercicios[0]).toMatchObject({ title: "Pratique" });
});

test("a chapter heading names the matching table without hiding a distinct caption", () => {
  const readings = outline([
    { type: "heading", id: "tercos", text: "Três usos de um terço", level: 2 },
    { type: "paragraph", role: "body", text: "Escolha o inteiro." },
    {
      type: "table",
      caption: "Três usos de um terço",
      headers: ["Medida"],
      rows: [["1/3"]],
    },
    { type: "table", caption: "Outro inteiro", headers: ["Medida"], rows: [["2/6"]] },
  ]);
  const html = renderToStaticMarkup(
    <LessonBody parts={lessonViews(readings).teoria} assets={[]} />,
  );

  expect(html.match(/Três usos de um terço/gu)).toHaveLength(1);
  expect(html).toContain('<table aria-labelledby="tercos">');
  expect(html).toContain("Outro inteiro");
  expect(html).toContain("Escolha o inteiro.");
});
