import type { Chapter } from "../structure";

export function exerciseSequence(chapters: Chapter[]): Chapter[] {
  const opening = chapters.filter((chapter) => chapter.companionOf);
  const applications = chapters.filter(
    (chapter) => !chapter.companionOf && chapter.title !== "Problema de aprofundamento",
  );
  const advanced = chapters.filter(
    (chapter) => chapter.title === "Problema de aprofundamento",
  );

  const ordered = [
    ...opening.map((chapter) => ({ ...chapter, title: "Primeiro exercício" })),
    ...applications,
    ...advanced,
  ];
  const counts = new Map<string, number>();

  for (const chapter of ordered) {
    if (chapter.title) {
      counts.set(chapter.title, (counts.get(chapter.title) ?? 0) + 1);
    }
  }

  return ordered.map((chapter) => {
    const unique = chapter.title && counts.get(chapter.title) === 1;

    return {
      ...chapter,
      answerKey: chapter.answerKey ?? (unique ? chapter.title : undefined),
    };
  });
}
