import { useState } from "react";
import type { Score } from "~/features/study/questions";
import { RetryChallenge } from "~/features/training/attempt/grading";
import type { Challenge, CourseState } from "~/features/training/attempt/model";
import type { TrainingSession } from "~/features/training/attempt/session";

type Choices = Record<string, string>;

export function useAttempt(
  challenge: Challenge,
  session: TrainingSession,
  update: (next: CourseState) => void,
) {
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [results, setResults] = useState<Score["items"]>([]);
  const [pending, setPending] = useState<Choices>({});
  const [busy, setBusy] = useState(false);
  const saving = Object.keys(pending).length > 0;

  async function choose(id: string, letter: string) {
    setPending((current) => ({ ...current, [id]: letter }));
    setResults((current) => current.filter((result) => result.id !== id));
    setMessage("");
    setFeedback("");

    try {
      update(await session.answer(challenge.id, id, letter));
    } catch {
      setMessage("Não foi possível salvar a escolha.");
    } finally {
      setPending((current) => settled(current, id, letter));
    }
  }

  async function correct() {
    if (busy || saving) {
      return;
    }

    setBusy(true);
    setMessage("");
    setFeedback("");

    try {
      update(await session.finish(challenge.id));
      setResults([]);
    } catch (error) {
      retry(error);
    } finally {
      setBusy(false);
    }
  }

  function retry(error: unknown) {
    if (error instanceof RetryChallenge) {
      setFeedback(error.message);
      setResults(error.results);
    } else {
      setMessage("Não foi possível corrigir. Tente novamente.");
    }
  }

  return {
    message,
    feedback,
    results,
    pending,
    saving,
    busy,
    choose,
    correct,
    dismiss: () => setMessage(""),
  };
}

function settled(pending: Choices, id: string, letter: string) {
  if (pending[id] !== letter) {
    return pending;
  }

  return Object.fromEntries(Object.entries(pending).filter(([key]) => key !== id));
}
