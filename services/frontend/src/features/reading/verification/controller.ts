import { useState } from "react";
import type { Progress } from "~/features/reading/progress";
import type { Quiz as Form, Score } from "~/features/study/questions";

export function useQuiz(id: string, progress: Progress) {
  const [quiz, setQuiz] = useState<Form>();
  const [score, setScore] = useState<Score>();
  const [answers, select] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [busy, working] = useState(false);
  const [marked, setMarked] = useState(false);
  const url = `/api/assessments/${encodeURIComponent(id)}`;

  async function start() {
    if (busy) {
      return;
    }

    working(true);
    setError("");

    try {
      const response = await fetch(url);

      if (!response.ok) {
        void response.body?.cancel();
        throw new Error("Não foi possível abrir a verificação.");
      }

      setQuiz(await response.json());
      select({});
      setScore(undefined);
    } catch {
      setError("Não foi possível abrir a verificação. Tente novamente.");
    } finally {
      working(false);
    }
  }

  async function submit() {
    if (!quiz) {
      return;
    }

    working(true);
    setError("");

    try {
      const response = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          version: quiz.version,
          answers: quiz.items.map((item) => ({
            id: item.id,
            choice: answers[item.id],
          })),
        }),
      });

      if (response.status === 409) {
        setQuiz(undefined);
        throw new Error("A verificação mudou. Abra uma nova tentativa.");
      }

      if (!response.ok) {
        throw new Error("Não foi possível corrigir. Tente novamente.");
      }

      const result: Score = await response.json();

      setMarked(result.passed && (await progress.approve(quiz.version)));
      setScore(result);
    } catch (failure) {
      setError((failure as Error).message);
    } finally {
      working(false);
    }
  }

  return {
    quiz,
    score,
    marked,
    answers,
    select,
    error,
    busy,
    start,
    submit,
    dismissError: () => setError(""),
  };
}

export type Quiz = ReturnType<typeof useQuiz>;
