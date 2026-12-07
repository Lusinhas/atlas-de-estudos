import { useEffect, useRef } from "react";
import type { Progress } from "~/features/reading/actions/progress";
import { Facts } from "~/features/study/layout";
import type { Score } from "~/features/study/questions";
import { AtlasIcon, Icon, Toast } from "~/ui/elements";
import { useQuiz } from "./controller";
import { QuizForm } from "./form";

interface Props {
  id: string;
  progress: Progress;
  exit?: () => void;
}

export function Assessment({ id, progress, exit }: Props) {
  const state = useQuiz(id, progress);
  const { quiz, score, error, busy, start } = state;
  const again = !!score || progress.approved;

  return (
    <section
      id="verificacao"
      className="st-panel st-assessment"
      aria-labelledby="titulo-verificacao"
    >
      <header className="st-head">
        <h2 id="titulo-verificacao">
          <AtlasIcon name="exam" size={16} />
          Verificação da aula
        </h2>
        <Facts items={["3 questões", "Mínimo de 2 acertos"]} />
      </header>
      {(!quiz || score) && (
        <div className="st-assessment-start">
          <p>
            {quiz
              ? "Refaça a verificação para conferir de novo a leitura."
              : "Conclua a leitura e a verificação para liberar a Aula rápida."}
          </p>
          <button
            type="button"
            className="button primary"
            onClick={start}
            aria-disabled={busy}
          >
            {again ? "Refazer verificação" : "Iniciar verificação"}
            <Icon name={again ? "refresh" : "arrow"} size={16} />
          </button>
        </div>
      )}
      <div className="st-assessment-body" data-active={!!quiz || undefined}>
        <div>
          <QuizForm state={state} />
          {score && <Result score={score} exit={exit} />}
        </div>
      </div>
      <Toast message={error} tone="error" dismiss={state.dismissError} />
    </section>
  );
}

function Result({ score, exit }: { score: Score; exit?: () => void }) {
  const summary = useRef<HTMLElement>(null);

  useEffect(() => {
    summary.current?.focus();
  }, []);

  return (
    <footer
      ref={summary}
      className="st-assessment-result"
      tabIndex={-1}
      data-passed={score.passed || undefined}
    >
      <Icon name={score.passed ? "success" : "alert"} size={16} />
      <span>
        <strong>
          {score.correct} de {score.total} acertos.
        </strong>{" "}
        {score.passed ? "Verificação concluída." : "Revise e tente novamente."}
      </span>
      {score.passed && exit && (
        <button type="button" className="button small" onClick={exit}>
          Continuar
        </button>
      )}
    </footer>
  );
}
