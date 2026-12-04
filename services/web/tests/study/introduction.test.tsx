import { expect, test } from "bun:test";
import type { ContentBlock } from "@atlas/core";
import { renderToStaticMarkup } from "react-dom/server";

import { LessonBody, outline } from "../../src/pages/learn/reader";

const opening = {
  type: "paragraph",
  role: "lead",
  text: "Na saliva há uma proteína chamada [b]amilase[/b].",
} satisfies ContentBlock;

test("theory openings keep inline markup and the following explanation", () => {
  const blocks = [
    opening,
    { type: "paragraph", role: "body", text: "Ela ajuda a quebrar o amido." },
  ] satisfies ContentBlock[];

  for (const prefix of [
    [],
    [{ type: "heading", level: 2, text: "Organelas" }],
  ] as const) {
    const parts = outline([...prefix, ...blocks]);
    const body = renderToStaticMarkup(<LessonBody parts={parts} assets={[]} />);

    expect(body.match(/class="lessonIntro"/g)).toHaveLength(1);
    expect(body).toContain("<strong>amilase</strong>");
    expect(body).toContain('<p class="paragraph body">Ela ajuda a quebrar o amido.');
  }
});

test("exercise context and quoted material retain their own presentations", () => {
  const blocks = [
    { type: "heading", level: 2, text: "Exercício da aula" },
    opening,
    { type: "quote", text: "Texto citado." },
    { type: "paragraph", role: "question", text: "Que partes da célula participam?" },
  ] satisfies ContentBlock[];
  const body = renderToStaticMarkup(<LessonBody parts={outline(blocks)} assets={[]} />);

  expect(body).not.toContain('class="lessonIntro"');
  expect(body).toContain('<p class="paragraph lead">');
  expect(body).toContain("<blockquote><p>Texto citado.</p></blockquote>");
});
