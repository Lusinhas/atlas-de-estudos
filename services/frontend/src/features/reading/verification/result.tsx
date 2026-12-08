import { useEffect, useRef } from "react";
import { Completion } from "~/features/reading/completion";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import type { Progress } from "~/features/reading/progress";
import { SignIn, visitorNote } from "~/features/study/progress";
import type { Score } from "~/features/study/questions";
import { Icon } from "~/ui/elements";

export interface Reader {
  path: string;
  strategy: boolean;
  change: (next: Mode, anchor?: string) => void;
}

interface Props {
  score: Score;
  marked: boolean;
  progress: Progress;
  reader: Reader;
}

interface Outcome {
  passed: boolean;
  pending: boolean;
  visitor: boolean;
  marked: boolean;
}

export function Result({ score, marked, progress, reader }: Props) {
  const summary = useRef<HTMLElement>(null);
  const visitor = progress.member === false;
  const pending = score.passed && !progress.complete && !visitor;
  const outcome = { passed: score.passed, pending, visitor, marked };
  const label = reader.strategy ? "Concluir estratégia" : "Concluir aula";

  useEffect(() => {
    summary.current?.focus();
  }, []);

  return (
    <section
      ref={summary}
      className="st-quiz-result"
      tabIndex={-1}
      aria-label="Resultado da verificação"
      data-passed={score.passed || undefined}
    >
      <p className="st-quiz-score">
        <b>{score.correct}</b> de {score.total} acertos
      </p>
      <p className="st-quiz-verdict">{verdict(outcome)}</p>
      {visitor && <p className="st-remark">{visitorNote}</p>}
      <div className="st-quiz-next">
        {visitor && <SignIn label="Entrar" />}
        {pending && <Completion progress={progress} label={label} />}
        {!pending && <Next passed={score.passed} reader={reader} />}
      </div>
    </section>
  );
}

function Next({ passed, reader }: { passed: boolean; reader: Reader }) {
  const mode: Mode = passed ? "rapida" : "teoria";

  return (
    <a
      className="button"
      href={modeLink(reader.path, mode)}
      onClick={(event) => follow(event, () => reader.change(mode))}
    >
      {passed ? "Abrir a Aula rápida" : "Rever a teoria"}
      <Icon name="arrow" size={16} />
    </a>
  );
}

function verdict({ passed, pending, visitor, marked }: Outcome) {
  if (!passed) {
    return "São precisos 2 acertos para passar. Revise a teoria e refaça a verificação.";
  }

  if (pending) {
    return "Verificação aprovada. Conclua a leitura para liberar a Aula rápida.";
  }

  if (visitor) {
    return "Verificação aprovada. A Aula rápida está liberada nesta visita.";
  }

  return marked
    ? "Verificação aprovada. A leitura foi registrada e a Aula rápida está liberada."
    : "Verificação aprovada. A Aula rápida está liberada.";
}
