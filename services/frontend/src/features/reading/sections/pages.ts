import type { Chapter } from "~/features/reading/content/chapters";
import type { Study } from "~/features/reading/publication";

type Kind = "topics" | "theory" | "method" | "preface";

interface Page {
  kind: Kind;
  chapters: Chapter[];
}

export function readingPages(chapters: Chapter[], concept?: Study["concept"]) {
  const pages: Page[] = [];

  for (const chapter of chapters) {
    const last = pages.at(-1);
    const method = chapter.title === "Como escolher o método" && chapter.level !== 4;
    const preface = chapter.level === 2 && chapter.blocks[0]?.role === "lead";
    const endOfTopics =
      last?.kind === "topics" && last.chapters[0].group !== chapter.group;
    const endOfMethod = last?.kind === "method" && chapter.level !== 4;

    if (
      !last ||
      method ||
      endOfTopics ||
      endOfMethod ||
      chapter.level === 2 ||
      last.kind === "preface"
    ) {
      const kind = method
        ? "method"
        : !last
          ? "topics"
          : preface
            ? "preface"
            : "theory";
      pages.push({ kind, chapters: [chapter] });
    } else {
      last.chapters.push(chapter);
    }
  }

  const tail = pages.findIndex((page) => page.kind === "preface");
  const outline = new Set(concept?.outline?.split(" · "));
  const rows = concept?.sections.filter((section) => {
    const repeat = chapters.some(
      (chapter) =>
        chapter.title === section.title &&
        chapter.blocks.map((block) => block.text).join("\n\n") === section.text,
    );

    if (repeat) {
      outline.add(section.title);
    }

    return !repeat;
  });

  const split =
    tail >= 0 &&
    !pages.slice(tail).some((page) => page.chapters.some((c) => outline.has(c.title)))
      ? tail
      : pages.length;

  return { main: pages.slice(0, split), additional: pages.slice(split), rows };
}

export type { Page as ReadingPage };
