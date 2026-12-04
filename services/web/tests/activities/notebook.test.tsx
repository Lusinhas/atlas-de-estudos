import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonBody, lessonViews, outline } from "../../src/pages/learn/reader";
import { PracticeBook } from "../../src/pages/learn/reader/practice";
import { cases } from "./index";

test("a learner can write before opening the explanation in the exercise view", () => {
  const parts = lessonViews(outline(cases)).exercicios;
  const context = { id: "lesson", title: "Vozes", href: "/aulas/portugues/vozes" };

  const html = renderToStaticMarkup(
    <PracticeBook.Provider value={context}>
      <LessonBody parts={parts} assets={[]} />
    </PracticeBook.Provider>,
  );

  expect(html).toContain("Primeiro exercício");
  expect(html).toContain("Salvar resposta");
  expect(html.indexOf("Sua resposta")).toBeLessThan(
    html.indexOf("Conferir o raciocínio"),
  );
  expect(html).toMatch(/id="exercise-[a-z0-9]+"/);

  const theory = renderToStaticMarkup(<LessonBody parts={parts} assets={[]} />);

  expect(theory).not.toContain("Sua resposta");
});
