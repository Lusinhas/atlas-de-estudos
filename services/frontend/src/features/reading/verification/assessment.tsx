import { useEffect, useRef } from "react";
import type { Progress } from "~/features/reading/actions/progress";
import type { Score } from "~/features/study/questions";
import { AtlasIcon, Icon, Toast } from "~/ui/elements";
import { useQuiz } from "./controller";
import { QuizForm } from "./form";

export function Assessment({
  id,
  progress,
  exit,
}: {
  id: string;
  progress: Progress;
  exit?: () => void;
}) {
  const state = useQuiz(id, progress);
  const { quiz, score, error, busy, start } = state;

  return (
    <section
      id="verificacao"
      className="window st-assessment"
      aria-labelledby="titulo-verificacao"
    >
      <header className="st-head">
        <span className="st-glyph" aria-hidden="true">
          <AtlasIcon name="exam" size={16} />
        </span>
        <div>
          <h2 id="titulo-verificacao">Verificação da aula</h2>
          <p className="meta">
            <span>3 questões</span>
            <span>Mínimo de 2 acertos</span>
          </p>
        </div>
        {(!quiz || score) && (
          <button
            type="button"
            className="button primary"
            onClick={start}
            aria-disabled={busy}
          >
            {score || progress.approved ? "Refazer verificação" : "Iniciar verificação"}
            <Icon name={score || progress.approved ? "refresh" : "arrow"} size={16} />
          </button>
        )}
      </header>
      <div className="st-assessment-body" data-active={!!quiz || undefined}>
        <div>
          <QuizForm state={state} />
          {score && <Result score={score} exit={exit} />}
        </div>
      </div>
      <Toast message={error} tone="error" dismiss={state.dismissError} />
      {!quiz && (
        <footer className="st-assessment-note">
          <Icon name="info" size={16} />
          <span>Conclua a leitura e a verificação para liberar a Aula rápida.</span>
        </footer>
      )}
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
