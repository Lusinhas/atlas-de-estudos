import type { ContentBlock } from "@atlas/core";
import { contextOf } from "../practice/prompt";
import type { Chapter } from "../structure";
import { learningTasks } from "./scan";

export function divide(chapter: Chapter) {
  const ranges = learningTasks(chapter.blocks);

  if (!ranges.length) {
    return { tasks: [], reading: chapter };
  }

  const tasks: Chapter[] = [];
  const remaining: ContentBlock[] = [];
  let position = 0;

  for (const [index, range] of ranges.entries()) {
    remaining.push(...chapter.blocks.slice(position, range.start));
    const source = chapter.blocks.slice(range.start, range.answer);
    const prompt = source.flatMap((block) =>
      block.type === "paragraph" && block.role === "question"
        ? contextOf(block)
        : [block],
    );
    const suffix = index ? `-pratica-${index + 1}` : "-pratica";
    const id = `${chapter.id}${suffix}`;

    tasks.push({
      kind: "chapter",
      id,
      title: chapter.title && !/^\d+$/.test(chapter.title) ? chapter.title : "Pratique",
      level: 2,
      style: "exercise",
      answerKey: id,
      solutionFrom: prompt.length,
      feedbackLabel: range.caution ? "Conferir resposta" : undefined,
      blocks: [...prompt, ...chapter.blocks.slice(range.answer, range.end)],
    });
    position = range.end;
  }

  remaining.push(...chapter.blocks.slice(position));
  const reading = remaining.length ? { ...chapter, blocks: remaining } : null;

  for (const [index, task] of tasks.entries()) {
    if (reading?.title) {
      task.theoryAnchor = chapter.id;
    } else if (!reading && !index) {
      task.id = chapter.id;
      task.anchor = chapter.anchor;
    }
  }

  return { tasks, reading };
}
