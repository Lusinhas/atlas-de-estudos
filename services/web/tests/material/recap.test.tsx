import { expect, test } from "bun:test";
import type { CalloutBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonNote } from "../../src/pages/learn/reader/annotations/note";

test("the biology recap distinguishes the prior lesson from the guidance", () => {
  const title = "O que é uma célula e como ela usa energia?";
  const text = "A membrana delimita a célula.";
  const block: CalloutBlock = {
    type: "callout",
    tone: "info",
    title: `Retomada: ${title}`,
    text,
  };

  const html = renderToStaticMarkup(<LessonNote block={block} />);

  expect(html).toContain('class="recapMark"><svg');
  expect(html).toContain('class="recapLabel">Retomada</span>');
  expect(html).toContain(`>${title}</strong>`);
  expect(html).toContain(`<p>${text}</p>`);
  expect(html).not.toMatch(/<a\s|<button\s/u);

  const note = renderToStaticMarkup(
    <LessonNote block={{ ...block, title: "Exemplo" }} />,
  );

  expect(note).toContain('class="lessonAnnotation example"');
  expect(note).not.toContain("recapLabel");
});
