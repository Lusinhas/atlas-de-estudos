import { expect, test } from "bun:test";

import type { ContentBlock } from "@atlas/core";

import { lessonViews, modeOf } from "../../src/pages/learn/reader/navigation";
import { outline, passages } from "../../src/pages/learn/reader/structure";
import { exercise, theory } from "./index";

test("imported heading levels become a continuous outline", () => {
  const content: ContentBlock[] = [
    { type: "heading", level: 2, id: "teoria", text: "Teoria" },
    ...theory,
    ...exercise,
  ];
  const parts = outline(content);
  const chapters = parts.filter((part) => part.kind === "chapter");

  expect(chapters.map((part) => part.level)).toEqual([2, 3, 3]);
  expect(chapters[0]?.id).toBe("teoria");
  const views = lessonViews(parts);

  expect(views.teoria.map((item) => item.kind)).toEqual([
    "chapter",
    "chapter",
    "references",
  ]);
  expect(modeOf("exemplos", views)).toBe("teoria");
});

test("exercise steps stay with the answer behind its control", () => {
  const [chapter] = outline(exercise);

  if (chapter?.kind !== "chapter") {
    throw new Error("An exercise chapter is required.");
  }

  const groups = passages(chapter);

  expect(groups.map((item) => item.solution)).toEqual([false, true]);
  expect(groups[0]?.blocks).toEqual(exercise.slice(1, 2));
  expect(groups[1]?.blocks).toEqual(exercise.slice(2));
  expect(passages({ ...chapter, style: "example" })).toHaveLength(1);
});

test("single citations stay in context and bibliography links keep their order", () => {
  const citation: ContentBlock = {
    type: "source",
    url: "https://example.org/a",
    text: "Material",
  };
  const parts = outline([...theory, citation, citation, ...exercise]);

  expect(parts.map((part) => part.kind)).toEqual(["chapter", "references", "chapter"]);
  expect(parts[0]?.kind === "chapter" && parts[0].blocks).toEqual(theory.slice(1));
  expect(parts[1]?.kind === "references" && parts[1].sources).toEqual([
    { ...citation, context: "Na aula: A oração principal" },
    { ...citation, context: "Na aula: A oração principal" },
  ]);
});

test("the exercise view keeps its context and moves its citation to the final panel", () => {
  const blocks = [...theory, ...exercise.slice(1)];
  const views = lessonViews(outline(blocks));

  expect(modeOf("exercicios", views)).toBe("exercicios");
  expect(views.exercicios[0]?.kind === "chapter" && views.exercicios[0].blocks).toEqual(
    exercise.slice(1),
  );
  expect(views.exercicios[0]).toMatchObject({ theoryAnchor: "aula-secao-1" });
  expect(views.exercicios.at(-1)).toMatchObject({
    kind: "references",
    sources: blocks.filter((block) => block.type === "source"),
  });
});
