import { type CSSProperties, type ReactNode, useEffect, useRef } from "react";
import type { Score } from "~/features/study/questions";

interface MeterProps {
  answered: number;
  total: number;
}

interface OutcomeProps {
  results: Score["items"];
  total: number;
  children: ReactNode;
}

export function Meter({ answered, total }: MeterProps) {
  const fill = { "--value": `${(answered / (total || 1)) * 100}%` } as CSSProperties;

  return (
    <span className="st-quiz-meter">
      <span>
        {answered} de {total} respondidas
      </span>
      <span className="progress" aria-hidden="true">
        <span style={fill} />
      </span>
    </span>
  );
}

export function Outcome({ results, total, children }: OutcomeProps) {
  const summary = useRef<HTMLElement>(null);
  const correct = results.filter((result) => result.correct).length;

  useEffect(() => {
    summary.current?.focus();
  }, []);

  return (
    <section
      ref={summary}
      className="st-quiz-result"
      tabIndex={-1}
      aria-label="Resultado do treino"
    >
      <p className="st-quiz-score">
        <b>{correct}</b> de {total} acertos
      </p>
      <p className="st-quiz-verdict" role="status">
        {children}
      </p>
    </section>
  );
}
