import type { Chapter } from "../structure";
import { divide } from "./divide";

export function separateTasks(theory: Chapter[], exercises: Chapter[]) {
  const reading: Chapter[] = [];
  const added: Chapter[] = [];
  const practice = [...exercises];
  const positions = new Map(practice.map((item, index) => [item.id, index]));

  for (const chapter of theory) {
    const split = divide(chapter);

    if (split.reading) {
      reading.push(split.reading);
    }

    for (const [index, task] of split.tasks.entries()) {
      const position = index === 0 ? positions.get(chapter.id) : undefined;
      const existing = position === undefined ? undefined : practice[position];

      if (existing && position !== undefined) {
        practice[position] = {
          ...existing,
          blocks: task.blocks,
          solutionFrom: task.solutionFrom,
          theoryAnchor: task.theoryAnchor,
        };
      } else {
        added.push(task);
      }
    }
  }

  const advanced = practice.findIndex(
    (item) => item.title === "Problema de aprofundamento",
  );
  practice.splice(advanced < 0 ? practice.length : advanced, 0, ...added);

  return { reading, practice };
}
