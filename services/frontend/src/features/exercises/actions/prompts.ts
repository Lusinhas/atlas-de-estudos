import { partition } from "~/features/lesson/content/chapters";
import type { Block, Lesson } from "~/features/lesson/publication";
import { activityLabel } from "~/features/lesson/publication/activities";

export function prompts(lesson: Lesson) {
  const { exercises } = partition(lesson.content ?? []);
  return exercises
    .map((chapter, index) => ({
      chapter,
      ...activityLabel(lesson.slug, chapter, index),
    }))
    .toSorted((a, b) => a.position - b.position)
    .map(({ chapter, label }, index) => {
      const intro = statement(chapter.blocks);
      const solution = chapter.blocks.filter((block) => !intro.includes(block));

      return {
        ...label,
        heading: heading(label.title, index + 1),
        id: chapter.id,
        intro,
        solution: reasoning(solution),
      };
    });
}

function statement(blocks: Block[]) {
  const explicit = blocks.filter(
    (block) => block.role === "question" || block.role === "lead",
  );

  if (explicit.length) {
    return explicit;
  }

  const start = blocks.findIndex(
    (block, index) =>
      index > 0 &&
      (block.activity?.appendTo ||
        (block.type === "callout" && block.title === "Resposta")),
  );

  return start < 0 ? blocks : blocks.slice(0, start);
}

function heading(title: string, number: number) {
  const parts = /^Prática\s+(\d+)\s*[:–—-]\s*(.+)$/iu.exec(title);

  if (parts) {
    return {
      number: parts[1],
      name: parts[2],
      prefix: title.slice(0, -parts[2].length),
    };
  }

  return { name: title, number: /^Prática\s+\d+$/iu.test(title) ? null : number };
}

function reasoning(blocks: Block[]) {
  const arranged: Block[] = [];

  for (const block of blocks) {
    const previous = arranged.at(-1);

    if (block.type === "list" && block.ordered && previous?.text?.includes("\uFFF9")) {
      arranged.splice(arranged.length - 1, 0, block);
    } else {
      arranged.push(block);
    }
  }

  return arranged;
}
