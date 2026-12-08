import type { Score } from "~/features/study/questions";
import type { Challenge, CourseState, Quiz } from "./model";

export class RetryChallenge extends Error {
  constructor(
    message: string,
    readonly results: Score["items"],
  ) {
    super(message);
  }
}

export async function finishChallenge(state: CourseState, challenge: Challenge) {
  const path = `/api/assessments/${encodeURIComponent(challenge.lessonId)}`;
  const answers = challenge.quiz.items.map(({ id }) => ({
    id,
    choice: challenge.answers[id],
  }));

  const response = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ version: challenge.quiz.version, answers }),
  });

  if (response.status === 409) {
    const replacement = await fetch(path);

    if (replacement.ok) {
      const quiz: Quiz = await replacement.json();

      return { ...state, challenge: { ...challenge, quiz, answers: {} } };
    }
  }

  if (!response.ok) {
    throw new Error("Não foi possível corrigir. Tente novamente.");
  }

  const score: Score = await response.json();

  if (!score.passed) {
    throw new RetryChallenge(
      "São precisos 2 acertos para liberar a disciplina. Revise as alternativas e corrija de novo.",
      score.items ?? [],
    );
  }

  const minutes = 20 + Math.floor(Math.random() * 26);

  return { ...state, challenge: null, pauseUntil: Date.now() + minutes * 60000 };
}
