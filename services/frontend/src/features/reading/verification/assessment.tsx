import type { Progress } from "~/features/reading/actions/progress";
import { Icon, Toast } from "~/ui/elements";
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
      className="st-assessment st-box"
      aria-labelledby="titulo-verificacao"
    >
      <header>
        <span className="st-book" aria-hidden="true">
          <Icon name="exam" size={18} />
        </span>
        <div>
          <h2 id="titulo-verificacao">Verificação da aula</h2>
          <small>
            <span>3 questões</span>
            <span>Mínimo de 2 acertos</span>
          </small>
        </div>
        {(!quiz || score) && (
          <button
            type="button"
            className="st-btn st-primary"
            onClick={start}
            disabled={busy}
          >
            {score || progress.approved ? "Refazer verificação" : "Iniciar verificação"}
            <Icon name="arrow" size={16} />
          </button>
        )}
      </header>
      <div className="st-assessment-body" data-active={!!quiz || undefined}>
        <div>
          <QuizForm state={state} />
          {score && (
            <footer
              className="st-assessment-result"
              data-outcome={score.passed ? "correct" : "review"}
              role="status"
            >
              <Icon name={score.passed ? "check" : "lesson"} size={16} />
              <span>
                <strong>
                  {score.correct} de {score.total} acertos.
                </strong>{" "}
                {score.passed ? "Verificação concluída." : "Revise e tente novamente."}
              </span>
              {score.passed && exit && (
                <button type="button" className="st-btn" onClick={exit}>
                  Continuar
                </button>
              )}
            </footer>
          )}
        </div>
      </div>
      <Toast message={error} tone="error" dismiss={state.dismissError} />
      {!quiz && (
        <footer>
          <Icon name="lesson" size={16} />
          <span>Conclua a leitura e a verificação para liberar a Aula rápida.</span>
        </footer>
      )}
    </section>
  );
}
