import { listRecords } from "~/features/notebook/local";
import { accumulate, type Candidate, type CourseState, type Quiz } from "./model";

export async function enterCourse(course: string, state: CourseState, draw: boolean) {
  const progress = await listRecords("progress");
  const completed = new Set(
    progress
      .filter((record) => record.value.completed !== false)
      .flatMap((record) => [
        record.id.replace(/^lesson:/, ""),
        String(record.value.lessonId ?? ""),
      ]),
  );
  const eligible = (lesson: Candidate) =>
    completed.has(lesson.lessonId) || completed.has(lesson.slug);

  if (state.challenge && !eligible(state.challenge)) {
    return { ...state, challenge: null };
  }

  if (!draw || state.challenge || state.pauseUntil > Date.now() || !completed.size) {
    return state;
  }

  const response = await fetch(`/api/surprise-training/${encodeURIComponent(course)}`);

  if (!response.ok) {
    return state;
  }

  const { items }: { items: Candidate[] } = await response.json();
  const candidates = items.filter(eligible);

  return candidates.length ? drawChallenge(state, candidates) : state;
}

async function drawChallenge(state: CourseState, candidates: Candidate[]) {
  const next = accumulate(state, candidates);

  if (Math.random() >= state.chance) {
    return next;
  }

  const lesson = candidates[Math.floor(Math.random() * candidates.length)];
  const response = await fetch(
    `/api/assessments/${encodeURIComponent(lesson.lessonId)}`,
  );

  if (!response.ok) {
    return next;
  }

  const quiz: Quiz = await response.json();

  if (quiz.items?.length !== 3) {
    return next;
  }

  return {
    ...next,
    chance: 0.01,
    challenge: { ...lesson, id: crypto.randomUUID(), quiz, answers: {} },
  };
}
