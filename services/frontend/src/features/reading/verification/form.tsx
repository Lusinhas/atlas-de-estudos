import { useEffect, useRef } from "react";
import { QuestionGroup } from "~/features/study/questions";
import type { useQuiz } from "./controller";

export function QuizForm({ state }: { state: ReturnType<typeof useQuiz> }) {
  const { quiz, score, answers, select, busy, submit } = state;
  const first = useRef<HTMLLegendElement>(null);

  useEffect(() => {
    if (quiz) {
      first.current?.focus();
    }
  }, [quiz]);

  if (!quiz) {
    return null;
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      {quiz.items.map((item, i) => (
        <QuestionGroup
          key={item.id}
          item={item}
          number={i + 1}
          disabled={!!score || busy}
          answer={answers[item.id]}
          select={(choice) => select({ ...answers, [item.id]: choice })}
          result={score?.items.find((r) => r.id === item.id)}
          legend={i === 0 ? first : undefined}
        />
      ))}
      {!score && (
        <button
          type="submit"
          className="button primary"
          disabled={busy || quiz.items.some((i) => !answers[i.id])}
        >
          Corrigir respostas
        </button>
      )}
    </form>
  );
}
