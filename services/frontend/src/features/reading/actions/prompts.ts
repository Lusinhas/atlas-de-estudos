import { partition } from "~/features/reading/content/chapters";
import type { Block, Lesson } from "~/features/reading/publication";
import { activityLabel } from "~/features/reading/publication/activities";

export function prompts(lesson: Lesson) {
  const { exercises } = partition(lesson.content ?? []);
  return exercises
    .map((chapter, index) => ({
      chapter,
      ...activityLabel(lesson.slug, chapter, index),
    }))
    .toSorted((a, b) => a.position - b.position)
    .map(({ chapter, label }) => {
      const intro = chapter.blocks.filter(
        (block) => block.role === "question" || block.role === "lead",
      );
      const solution = chapter.blocks.filter(
        (block) => !intro.includes(block) && block.role !== "question",
      );

      return {
        ...label,
        id: chapter.id,
        intro: intro.length ? intro : chapter.blocks,
        solution: reasoning(solution),
      };
    });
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
