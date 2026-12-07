import { useState } from "react";
import type { Score } from "~/features/study/questions";
import { RetryChallenge } from "~/features/training/attempt/grading";
import type { Challenge, CourseState } from "~/features/training/attempt/model";
import type { TrainingSession } from "~/features/training/attempt/session";

type Choices = Record<string, string>;
type Report = typeof quiet;
type Explain = (error: unknown) => Partial<Report>;
type Reporter = ReturnType<typeof useReport>;

interface Attempt {
  challenge: Challenge;
  session: TrainingSession;
  update: (next: CourseState) => void;
}

const quiet = { message: "", feedback: "", results: [] as Score["items"] };
const unsaved = () => ({ message: "Não foi possível salvar a escolha." });

export function useAttempt(attempt: Attempt) {
  const { challenge, session, update } = attempt;
  const report = useReport();
  const [pending, setPending] = useState<Choices>({});
  const saving = Object.keys(pending).length > 0;
  const { busy, correct } = useCorrection(attempt, report, saving);

  async function choose(id: string, letter: string) {
    setPending((current) => ({ ...current, [id]: letter }));
    report.revise(id);

    await report.capture(async () => {
      update(await session.answer(challenge.id, id, letter));
    }, unsaved);
    setPending((current) => settled(current, id, letter));
  }

  return { ...report.state, pending, saving, busy, choose, correct };
}

function useReport() {
  const [state, setState] = useState(quiet);
  const change = (next: Partial<Report>) =>
    setState((current) => ({ ...current, ...next }));

  async function capture(task: () => Promise<void>, explain: Explain) {
    try {
      await task();
    } catch (error) {
      change(explain(error));
    }
  }

  return {
    state: { ...state, dismiss: () => change({ message: "" }) },
    change,
    capture,
    revise: (id: string) =>
      setState(({ results }) => ({
        ...quiet,
        results: results.filter((result) => result.id !== id),
      })),
  };
}

function useCorrection(attempt: Attempt, report: Reporter, saving: boolean) {
  const { challenge, session, update } = attempt;
  const [busy, setBusy] = useState(false);

  async function correct() {
    if (busy || saving) {
      return;
    }

    setBusy(true);
    report.change({ message: "", feedback: "" });

    await report.capture(async () => {
      update(await session.finish(challenge.id));
      report.change({ results: [] });
    }, rejected);
    setBusy(false);
  }

  return { busy, correct };
}

function rejected(error: unknown): Partial<Report> {
  return error instanceof RetryChallenge
    ? { feedback: error.message, results: error.results }
    : { message: "Não foi possível corrigir. Tente novamente." };
}

function settled(pending: Choices, id: string, letter: string) {
  if (pending[id] !== letter) {
    return pending;
  }

  return Object.fromEntries(Object.entries(pending).filter(([key]) => key !== id));
}
