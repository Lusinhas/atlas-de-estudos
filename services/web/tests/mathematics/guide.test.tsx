import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { Preview } from "../../src/pages/learn/lesson/preview";
import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";
import { readingViews } from "../../src/pages/learn/study";
import { content, guide } from "./index";

test("the guide pairs equation notes, prompt and answer in their original views", () => {
  const views = readingViews(lessonViews(outline(content)), {
    formulaGuide: guide,
    examples: [],
    guided: null,
    concept: null,
    unit: null,
  });
  const theory = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);
  const worked = renderToStaticMarkup(
    <LessonBody parts={views.exemplos} assets={[]} />,
  );

  expect(theory).toContain("Fórmulas da aula");
  expect(theory).toContain('id="formulas-da-aula"');
  expect(theory).toContain('id="aula-secao-1"');
  expect(theory).toMatch(/Escolha o inteiro\.<\/p><span class="formula displayed"/);
  expect(theory).toContain("Símbolos da fórmula");
  expect(worked.match(/Oito lápis\./g)).toHaveLength(1);
  const [first, disclosed] = worked.split('<details class="exampleSolution">');
  expect(first).toContain("Quantos lápis?");
  expect(first).not.toContain("Oito lápis.");
  expect(disclosed).toContain("Oito lápis.");
  expect(worked).toContain('id="exemplo-formulas"');
  expect(worked).toContain('id="aula-secao-5"');
  expect(worked).toMatch(/Cada parte tem quatro\.<\/p><span class="formula displayed"/);
});

test("the quick lesson includes the rule once and leaves out the worked calculation", () => {
  const views = lessonViews(outline(content));
  const quick = renderToStaticMarkup(
    <Preview parts={views.rapida} assets={[]} guide={guide} />,
  );
  const plain = renderToStaticMarkup(<Preview parts={views.rapida} assets={[]} />);

  expect(quick.match(/<h2>Fórmulas da aula<\/h2>/g)).toHaveLength(1);
  expect(quick).toContain("Escolha o inteiro.");
  expect(quick.split(guide.idea)).toHaveLength(2);
  expect(quick).not.toContain("<table");
  expect(quick).not.toContain("Quantos lápis?");
  expect(plain).not.toContain("Fórmulas da aula");
});

test("fractions retain equal bar widths and remove captions repeated in legacy text", () => {
  const views = readingViews(
    lessonViews(
      outline([
        { type: "paragraph", role: "body", text: "Compare as duas barras." },
        { type: "paragraph", role: "body", text: "Três de quatro." },
      ]),
    ),
    {
      fractionModel: {
        total: 4,
        selected: 3,
        caption: "Três de quatro.",
        equivalent: { total: 8, selected: 6, caption: "Seis de oito." },
      },
      examples: [],
      guided: null,
      concept: null,
      unit: null,
    },
  );
  const html = renderToStaticMarkup(<LessonBody parts={views.teoria} assets={[]} />);

  expect(html).toMatch(
    /Compare as duas barras\.<\/p><\/div><div id="representacao-fracoes">/,
  );
  expect(html.match(/class="fractionBar"/g)).toHaveLength(2);
  expect(html.match(/data-filled="true"/g)).toHaveLength(9);
  expect(html.match(/data-filled="false"/g)).toHaveLength(3);
  expect(html.match(/Três de quatro\./g)).toHaveLength(1);
  expect(html).toContain("Seis de oito.");
});
