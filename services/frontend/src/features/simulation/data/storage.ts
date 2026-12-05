import type { Attempt } from "./model";

function key(owner: string) {
  return `atlas:simulado:v1:${owner}`;
}

export function loadAttempt(owner: string): Attempt | undefined {
  const raw = sessionStorage.getItem(key(owner));

  if (!raw) {
    return;
  }

  try {
    const value = JSON.parse(raw) as Attempt;
    const { paper, score } = value;

    if (
      Array.isArray(paper?.items) &&
      paper.items.length > 0 &&
      Number.isFinite(paper.deadline) &&
      Number.isFinite(paper.entered) &&
      Number.isInteger(paper.index) &&
      paper.items[paper.index] &&
      paper.choices &&
      paper.elapsed &&
      (!score || Array.isArray(score.items))
    ) {
      return value;
    }
  } catch {
    return;
  }
}

export function saveAttempt(owner: string, attempt?: Attempt) {
  if (attempt) {
    sessionStorage.setItem(key(owner), JSON.stringify(attempt));
  } else {
    sessionStorage.removeItem(key(owner));
  }
}
