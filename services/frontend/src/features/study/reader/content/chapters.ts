import type { Block } from "~/features/study/reader/publication";

export interface Chapter {
  id: string;
  title: string;
  blocks: Block[];
}

export function partition(blocks: Block[]) {
  const theory: Chapter[] = [];
  const examples: Chapter[] = [];
  const exercises: Chapter[] = [];
  let chapter: Chapter = { id: "abertura", title: "Como aplicar", blocks: [] };
  let active = theory;
  const activities = new Map<string, Chapter>();
  theory.push(chapter);

  for (const [i, block] of blocks.entries()) {
    if (block.type === "source") {
      continue;
    }
    if (block.activity) {
      const mark = block.activity;
      const key = mark.appendTo ?? mark.id;
      let group = activities.get(key);
      if (!group) {
        group = { id: key, title: mark.title ?? chapter.title, blocks: [] };
        activities.set(key, group);
        (mark.kind === "exercise" ? exercises : examples).push(group);
      }
      group.blocks.push(block);
      if (!block.retain) {
        continue;
      }
    }
    if (block.type === "heading") {
      const title = block.text ?? "";
      chapter = { id: block.id ?? `secao-${i}`, title, blocks: [] };
      active = /exemplo|resolução comentada|primeiro olhar/i.test(title)
        ? examples
        : /problema de aprofundamento|prática|exercício/i.test(title)
          ? exercises
          : theory;
      active.push(chapter);
    } else if (
      block.role === "question" &&
      (active === theory || chapter.title === "Resolução comentada") &&
      !chapter.blocks.some((b) => b.role === "question")
    ) {
      const task = { id: `questao-${i}`, title: chapter.title, blocks: [block] };
      exercises.push(task);
      chapter = task;
      active = exercises;
    } else {
      chapter.blocks.push(block);
    }
  }
  return {
    theory: theory.filter((c) => c.blocks.length),
    examples: examples.filter((c) => c.blocks.length),
    exercises: exercises.filter((c) =>
      c.blocks.some((b) => b.role === "question" || b.activity),
    ),
  };
}
