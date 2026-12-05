import type { Paper } from "../data";

export function begin(
  items: Paper["items"],
  minutes: number,
  requested: number,
): Paper {
  const started = Date.now();

  return {
    items,
    started,
    deadline: started + minutes * 60000,
    entered: started,
    requested,
    index: 0,
    choices: {},
    elapsed: {},
  };
}

export function account(paper: Paper, at: number): Paper {
  const time = Math.min(at, paper.deadline);
  const id = paper.items[paper.index]?.id;

  if (!id || time <= paper.entered) {
    return paper;
  }

  return {
    ...paper,
    entered: time,
    elapsed: {
      ...paper.elapsed,
      [id]: (paper.elapsed[id] ?? 0) + time - paper.entered,
    },
  };
}

export function elapsedTime(paper: Paper, id: string) {
  return Math.max(0, Math.floor((paper.elapsed[id] ?? 0) / 1000));
}
