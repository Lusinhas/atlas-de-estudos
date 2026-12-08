import { type ReactNode, useEffect, useRef } from "react";
import { QuestionGroup } from "~/features/study/questions";
import { Icon } from "~/ui/elements";
import type { useQuiz } from "./controller";

type Quiz = ReturnType<typeof useQuiz>;

export function QuizForm({ state, result }: { state: Quiz; result: ReactNode }) {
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

  const total = quiz.items.length;

  return (
    <form
      className="st-quiz-form"
      data-scored={!!score || undefined}
      onSubmit={(event) => {
        event.preventDefault();
        void submit();
      }}
    >
      <div className="sheet-body st-quiz-cards">
        {quiz.items.map((item, index) => (
          <QuestionGroup
            key={item.id}
            item={item}
            number={index + 1}
            total={total}
            disabled={!!score || busy}
            answer={answers[item.id]}
            select={(choice) => select({ ...answers, [item.id]: choice })}
            result={score?.items.find((entry) => entry.id === item.id)}
            legend={index === 0 ? first : undefined}
          />
        ))}
        {result}
      </div>
      <Actions state={state} />
    </form>
  );
}

function Actions({ state }: { state: Quiz }) {
  const { quiz, score, answers, busy, start } = state;
  const total = quiz?.items.length ?? 0;
  const answered = quiz?.items.filter((item) => answers[item.id]).length ?? 0;
  const missing = total - answered;

  return (
    <footer className="sheet-foot st-quiz-actions">
      <p className="st-quiz-hint">{hint(missing, !!score)}</p>
      {score ? (
        <button
          type="button"
          className="button"
          onClick={start}
          aria-busy={busy || undefined}
        >
          <Icon name="refresh" size={16} />
          Refazer verificação
        </button>
      ) : (
        <button
          type="submit"
          className="button primary"
          disabled={busy || missing > 0}
          aria-busy={busy || undefined}
        >
          Corrigir respostas
        </button>
      )}
    </footer>
  );
}

function hint(missing: number, corrected: boolean) {
  if (corrected) {
    return "Você pode refazer a verificação quando quiser.";
  }

  if (!missing) {
    return "Tudo respondido. Corrija para ver o resultado.";
  }

  return missing === 1 ? "Falta 1 questão." : `Faltam ${missing} questões.`;
}
