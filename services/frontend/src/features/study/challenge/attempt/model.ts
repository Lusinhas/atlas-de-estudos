import type { Quiz } from "~/features/study/questions";

export type { Quiz } from "~/features/study/questions";
export interface Candidate {
  lessonId: string;
  slug: string;
  title: string;
}
export interface Challenge extends Candidate {
  id: string;
  quiz: Quiz;
  answers: Record<string, string>;
}
export interface CourseState {
  chance: number;
  seen: string[];
  pauseUntil: number;
  challenge: Challenge | null;
}

export function fromRecord(fields?: Record<string, unknown>): CourseState {
  return {
    chance: typeof fields?.chance === "number" ? fields.chance : 0.01,
    seen: Array.isArray(fields?.seen)
      ? fields.seen.filter((s) => typeof s === "string")
      : [],
    pauseUntil: typeof fields?.pauseUntil === "number" ? fields.pauseUntil : 0,
    challenge: (fields?.challenge as Challenge) ?? null,
  };
}

export function accumulate(state: CourseState, completed: Candidate[]) {
  const fresh = completed
    .map((c) => c.lessonId)
    .filter((id) => !state.seen.includes(id));

  return {
    ...state,
    seen: [...state.seen, ...fresh],
    chance: Math.min(0.08, state.chance + fresh.length * 0.005),
  };
}
