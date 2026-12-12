import type { Score } from "~/ui/question";
import { ApiError, json } from "~/ui/session";
import type { Challenge, CourseState, Quiz } from "./model";

export class RetryChallenge extends Error {
  constructor(
    message: string,
    readonly results: Score["items"],
  ) {
    super(message);
  }
}

const retry = "Não foi possível corrigir. Tente novamente.";

export async function finishChallenge(state: CourseState, challenge: Challenge) {
  const path = `/api/assessments/${encodeURIComponent(challenge.lessonId)}`;
  const answers = challenge.quiz.items.map(({ id }) => ({
    id,
    choice: challenge.answers[id],
  }));

  const body = JSON.stringify({ version: challenge.quiz.version, answers });
  let score: Score;

  try {
    score = await json(path, posted(body), retry);
  } catch (error) {
    const quiz = await replaced(path, error);

    return { ...state, challenge: { ...challenge, quiz, answers: {} } };
  }

  if (!score.passed) {
    throw new RetryChallenge(
      "São precisos 2 acertos para liberar a disciplina. Revise as alternativas e corrija de novo.",
      score.items ?? [],
    );
  }

  const minutes = 20 + Math.floor(Math.random() * 26);

  return { ...state, challenge: null, pauseUntil: Date.now() + minutes * 60000 };
}

function posted(body: string): RequestInit {
  return { method: "POST", headers: { "Content-Type": "application/json" }, body };
}

async function replaced(path: string, error: unknown): Promise<Quiz> {
  if (!(error instanceof ApiError) || error.status !== 409) {
    throw error;
  }

  return json(path, {}, retry);
}
