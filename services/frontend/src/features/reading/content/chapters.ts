import type { Block } from "~/features/reading/publication";

export interface Chapter {
  id: string;
  title: string;
  blocks: Block[];
  level?: number;
  group?: number;
  origin?: { anchor: string; example: boolean };
}

export function partition(blocks: Block[], figureCaption?: string) {
  const theory: Chapter[] = [];
  const examples: Chapter[] = [];
  const exercises: Chapter[] = [];
  let chapter: Chapter = { id: "abertura", title: "Como aplicar", blocks: [] };
  let active = theory;
  let group = 0;
  let parent = theory;
  const activities = new Map<string, Chapter>();

  theory.push(chapter);

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const following = blocks[i + 1];
    const citation =
      block.role === "note" &&
      following?.type === "source" &&
      following.text === block.text;
    const caption =
      figureCaption &&
      block.type === "paragraph" &&
      block.text === figureCaption &&
      !block.activity;

    if (block.type === "source" || citation || caption) {
      continue;
    }

    if (block.activity) {
      const mark = block.activity;
      const key = mark.appendTo ?? mark.id;
      let activity = activities.get(key);

      if (!activity) {
        activity = { id: key, title: mark.title ?? chapter.title, blocks: [] };
        activities.set(key, activity);
        (mark.kind === "exercise" ? exercises : examples).push(activity);
      }

      activity.blocks.push(block);

      if (!block.retain) {
        continue;
      }
    }

    if (active === theory && block.type === "callout" && block.title === "Exemplo") {
      const key = `callout:${chapter.id}`;
      let example = activities.get(key);
      if (!example) {
        example = { id: chapter.id, title: chapter.title, blocks: [] };
        activities.set(key, example);
        examples.push(example);
      }

      example.blocks.push(block);
      continue;
    }

    if (block.type === "heading") {
      const title = block.text ?? "";
      const level = block.level ?? 3;
      const lane = /exemplo|resolução comentada|primeiro olhar/i.test(title)
        ? examples
        : /problema de aprofundamento|prática|exercício/i.test(title)
          ? exercises
          : level > 3
            ? parent
            : theory;

      if (level <= 3) {
        parent = lane;
      }

      if (level === 2 || (lane === theory && active !== theory)) {
        group = i;
      }

      chapter = { id: block.id ?? `secao-${i}`, title, blocks: [], level, group };
      active = lane;
      active.push(chapter);
    } else if (
      block.role === "question" &&
      (active === theory ||
        chapter.title === "Resolução comentada" ||
        (active === examples &&
          chapter.level === 4 &&
          !/exemplo/i.test(chapter.title))) &&
      !chapter.blocks.some((b) => b.role === "question")
    ) {
      const task = {
        id: `questao-${i}`,
        title: chapter.title,
        blocks: [block],
        origin: {
          anchor: chapter.id.replace(
            /^secao-(\d+)$/,
            (_, n) => `aula-secao-${Number(n) + 1}`,
          ),
          example: active === examples,
        },
      };

      if (
        chapter.title === "Resolução comentada" &&
        chapter.blocks.some((item) => item.type === "list") &&
        following?.role === "question"
      ) {
        const parts = following.text?.match(/^(.+[.!?][”"’]?)\s+([^.!?]+\?)$/s);
        const prompt = parts
          ? [
              { ...following, role: "lead", text: parts[1] },
              { ...following, text: parts[2] },
            ]
          : [following];

        chapter.blocks.unshift(...prompt);
        i++;
      }

      exercises.push(task);
      chapter = task;
      active = exercises;
    } else {
      chapter.blocks.push(block);
    }
  }

  return {
    theory: theory.filter(
      (c, i) => c.blocks.length || (c.level === 3 && theory[i + 1]?.level === 4),
    ),
    examples: examples.filter((c) => c.blocks.length),
    exercises: exercises.filter((c) =>
      c.blocks.some((b) => b.role === "question" || b.activity),
    ),
  };
}
