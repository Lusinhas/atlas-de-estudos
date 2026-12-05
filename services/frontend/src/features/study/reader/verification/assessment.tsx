import type { Progress } from "~/features/study/reader/actions/progress";
import { Icon } from "~/ui/elements";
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
    <section id="verificacao" className="st-assessment st-box">
      <header>
        <span className="st-book" aria-hidden="true">
          <Icon name="exam" size={18} />
        </span>
        <div>
          <h2>Verificação da aula</h2>
          <small>
            <span>3 questões</span>
            <span aria-hidden="true">·</span>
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
      <QuizForm state={state} />
      {score && (
        <p role="status">
          {score.correct} de {score.total} acertos. 
          {score.passed ? "Verificação concluída." : "Revise e tente novamente."}
          {score.passed && exit && (
            <button type="button" onClick={exit}>
              Continuar
            </button>
          )}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      {!quiz && (
        <footer>
          <Icon name="lesson" size={16} />
          <span>Conclua a leitura e a verificação para liberar a Aula rápida.</span>
        </footer>
      )}
    </section>
  );
}
