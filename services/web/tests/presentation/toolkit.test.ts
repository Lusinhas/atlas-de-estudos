import { expect, test } from "bun:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { ui } from "../../src";
import { Button } from "../../src/ui";
import { Formula, Material } from "../../src/ui/material";
import { Difficulty } from "../../src/ui/metadata";

test("the public toolkit still exports common controls and rich rendering", () => {
  expect(ui.Button).toBe(Button);
  expect(ui.Material).toBe(Material);
  expect(ui.Formula).toBe(Formula);
});

test("difficulty shows both a named level and its scale only when supplied", () => {
  for (const [value, label, filled] of [
    ["facil", "fácil", 1],
    ["medio", "média", 2],
    ["dificil", "difícil", 3],
  ] as const) {
    const html = renderToStaticMarkup(createElement(Difficulty, { value }));

    expect(html).toContain(`aria-label="Dificuldade ${label}"`);
    expect(html).toContain(`</svg>${label[0]?.toUpperCase()}${label.slice(1)}</span>`);
    expect(html.match(/fill="currentColor"/gu)).toHaveLength(filled);
  }

  expect(renderToStaticMarkup(createElement(Difficulty, { value: null }))).toBe("");
  expect(renderToStaticMarkup(createElement(Difficulty, { value: "discursiva" }))).toBe(
    "",
  );
});

test("a catalog level stays grouped after the question number or on its own", () => {
  for (const metadata of [["Questão 1"], []]) {
    const card = createElement(ui.CatalogCard, {
      to: "/questoes/1",
      title: "Frações",
      metadata,
      difficulty: "medio",
      action: "Resolver",
    });
    const html = renderToStaticMarkup(createElement(MemoryRouter, {}, card));
    const prefix = metadata.length ? "<span>Questão 1</span>" : "";

    expect(html).toContain(
      `class="lessonCardMeta">${prefix}<span class="lessonLevel"><span class="difficultyLevel"`,
    );
  }

  const individual = renderToStaticMarkup(
    createElement(Difficulty, { value: "medio" }),
  );

  expect(individual).not.toContain("lessonLevel");
});
