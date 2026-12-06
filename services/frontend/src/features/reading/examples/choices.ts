import type { Chapter } from "~/features/reading/content/chapters";
import type { Study } from "~/features/reading/publication";

export function availableExamples(study: Study) {
  return [...(study.examples ?? []), ...(study.bankExamples ?? [])].filter(
    (entry) => entry.prompt && entry.answer && Array.isArray(entry.steps),
  );
}

export function examplePages(chapters: Chapter[]) {
  const index = chapters.findIndex((chapter) => chapter.title === "Primeiro olhar");
  const scene = chapters[index];
  const definition = chapters[index + 1];
  const hasDefinition =
    scene &&
    definition?.level === 4 &&
    definition.blocks.every((b) => b.type === "paragraph");

  if (!scene) {
    return { chapters };
  }

  return {
    opening: { scene, definition: hasDefinition ? definition : undefined },
    chapters: chapters.filter(
      (c) => c !== scene && !(hasDefinition && c === definition),
    ),
  };
}

export function workedPages(chapters: Chapter[], guide?: Study["formulaGuide"]) {
  type Page = {
    id: string;
    title: string;
    chapter?: Chapter;
    sourceAnchor?: string;
    formula?: NonNullable<Study["formulaGuide"]>["example"];
  };
  const pages: Page[] = chapters.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    chapter,
  }));
  const example = guide?.example;
  if (!example) {
    return pages;
  }

  const index = chapters.findIndex(
    (chapter) =>
      chapter.title === "Exemplo" &&
      chapter.blocks.some(
        (block) => block.type === "callout" && block.text === example.answer,
      ) &&
      chapter.blocks.some(
        (block) =>
          block.type === "list" &&
          JSON.stringify(block.items) === JSON.stringify(example.steps),
      ),
  );
  const formula: Page = {
    id: "exemplo-formulas",
    title: "Aplicando a fórmula",
    formula: example,
  };
  if (index < 0) {
    return [formula, ...pages];
  }

  const represented = new Set([
    example.prompt,
    example.method,
    example.answer,
    ...(example.notes ?? []),
    ...(guide.notes ?? []),
  ]);
  const chapter = chapters[index];
  const remaining = chapter.blocks.filter((block) => {
    if (block.type === "list") {
      return JSON.stringify(block.items) !== JSON.stringify(example.steps);
    }

    return !block.text || !represented.has(block.text);
  });
  if (remaining.length) {
    pages[index] = { ...pages[index], chapter: { ...chapter, blocks: remaining } };
  } else if (chapter.id !== formula.id && chapter.id !== "exemplo-formula") {
    formula.sourceAnchor = chapter.id;
  }

  pages.splice(index, remaining.length ? 0 : 1, formula);
  return pages;
}
