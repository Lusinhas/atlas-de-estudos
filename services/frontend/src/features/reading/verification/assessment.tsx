import { useEffect, useRef } from "react";
import type { Progress } from "~/features/reading/actions/progress";
import { Completion } from "~/features/reading/completion";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import { Facts } from "~/features/study/layout";
import { SignIn, visitorNote } from "~/features/study/progress";
import type { Score } from "~/features/study/questions";
import { Icon, Toast } from "~/ui/elements";
import { useQuiz } from "./controller";
import { QuizForm } from "./form";

export interface Reader {
  path: string;
  strategy: boolean;
  change: (next: Mode, anchor?: string) => void;
}

interface Props {
  id: string;
  progress: Progress;
  reader: Reader;
}

interface ResultProps {
  score: Score;
  marked: boolean;
  progress: Progress;
  reader: Reader;
}

export function Assessment({ id, progress, reader }: Props) {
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
          <Icon name="exam" size={16} />
          Verificação da aula
        </h2>
        <Facts items={["3 questões", "Mínimo de 2 acertos"]} />
      </header>
      {(!quiz || score) && (
        <div className="st-assessment-start">
          <button
            type="button"
            className={again ? "button" : "button primary"}
            onClick={start}
            aria-disabled={busy}
            aria-busy={busy || undefined}
          >
            {again ? "Refazer verificação" : "Iniciar verificação"}
            <Icon name={again ? "refresh" : "arrow"} size={16} />
          </button>
          <p>{intro(!!quiz, progress.approved)}</p>
        </div>
      )}
      <div className="st-assessment-body" data-active={!!quiz || undefined}>
        <div>
          <QuizForm state={state} />
          {score && (
            <Result
              score={score}
              marked={state.marked}
              progress={progress}
              reader={reader}
            />
          )}
        </div>
      </div>
      <Toast message={error} tone="error" dismiss={state.dismissError} />
    </section>
  );
}

function Result({ score, marked, progress, reader }: ResultProps) {
  const summary = useRef<HTMLElement>(null);
  const visitor = progress.member === false;
  const pending = score.passed && !progress.complete && !visitor;
  const rapida = modeLink(reader.path, "rapida");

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
        {verdict(score.passed, pending, marked)}
        {visitor && <small className="st-visitor-note"> {visitorNote}</small>}
      </span>
      {visitor && <SignIn label="Entrar para salvar" quiet />}
      {pending && <Completion progress={progress} strategy={reader.strategy} />}
      {score.passed && !pending && (
        <a
          className="button"
          href={rapida}
          onClick={(event) => follow(event, () => reader.change("rapida"))}
        >
          Abrir a Aula rápida
          <Icon name="arrow" size={16} />
        </a>
      )}
    </footer>
  );
}

function intro(open: boolean, approved: boolean) {
  if (open) {
    return "Refaça a verificação para conferir de novo a leitura.";
  }

  return approved
    ? "Você já passou nesta verificação. Refaça para revisar as questões."
    : "Responda a três questões sobre a leitura. Dois acertos liberam a Aula rápida.";
}

function verdict(passed: boolean, pending: boolean, marked: boolean) {
  if (!passed) {
    return "Revise e tente novamente.";
  }

  if (pending) {
    return "Verificação concluída. Marque a leitura como concluída para liberar a Aula rápida.";
  }

  return marked
    ? "Verificação concluída. A leitura foi registrada e a Aula rápida está liberada."
    : "Verificação concluída. A Aula rápida está liberada.";
}
