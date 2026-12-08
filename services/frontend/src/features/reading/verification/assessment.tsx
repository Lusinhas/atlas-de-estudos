import type { CSSProperties } from "react";
import { Box } from "~/features/reading/boxes";
import type { Progress } from "~/features/reading/progress";
import { labelled } from "~/ui/common";
import { Icon, Toast } from "~/ui/elements";
import type { Quiz } from "./controller";
import { QuizForm } from "./form";
import { type Reader, Result } from "./result";

export { type Quiz, useQuiz } from "./controller";
export type { Reader } from "./result";

interface Props {
  state: Quiz;
  progress: Progress;
  reader: Reader;
}

export function Assessment({ state, progress, reader }: Props) {
  const { quiz, score } = state;
  const noun = reader.strategy ? "estratégia" : "aula";
  const result = score && (
    <Result score={score} marked={state.marked} progress={progress} reader={reader} />
  );

  return (
    <Box
      id="verificacao"
      title={`Verificação da ${noun}`}
      icon="exam"
      aside={quiz && <Meter state={state} />}
      className="st-quiz"
      bare
    >
      {quiz && (
        <div className="st-quiz-reveal">
          <QuizForm state={state} result={result} />
        </div>
      )}
      {!quiz && progress.missing && (
        <p className="st-remark">Esta aula ainda não tem uma verificação publicada.</p>
      )}
      {!quiz && !progress.missing && (
        <Start state={state} approved={progress.approved} />
      )}
      <Toast message={state.error} tone="error" dismiss={state.dismissError} />
    </Box>
  );
}

function Start({ state, approved }: { state: Quiz; approved: boolean }) {
  return (
    <div className="st-quiz-start">
      <p>
        {approved
          ? "Você já passou nesta verificação. Refaça quando quiser revisar as questões."
          : "Responda a três questões sobre a leitura para conferir o que ficou claro."}
      </p>
      <dl className="facts">
        <Fact term="Questões" value="3" />
        <Fact term="Mínimo" value="2 acertos" />
        <Fact term="Ao passar" value="Libera a Aula rápida" />
      </dl>
      <div className="st-quiz-go">
        <button
          type="button"
          className={approved ? "button" : "button primary"}
          onClick={state.start}
          aria-disabled={state.busy}
          aria-busy={state.busy || undefined}
        >
          {approved ? "Refazer verificação" : "Iniciar verificação"}
          <Icon name={approved ? "refresh" : "arrow"} size={16} />
        </button>
      </div>
    </div>
  );
}

function Fact({ term, value }: { term: string; value: string }) {
  return (
    <div>
      <dt>{labelled(term)}</dt>
      <dd>{value}</dd>
    </div>
  );
}

function Meter({ state }: { state: Quiz }) {
  const items = state.quiz?.items ?? [];
  const answered = items.filter((item) => state.answers[item.id]).length;
  const fill = {
    "--value": `${(answered / (items.length || 1)) * 100}%`,
  } as CSSProperties;

  return (
    <span className="st-quiz-meter">
      <span>
        {answered} de {items.length} respondidas
      </span>
      <span className="progress" aria-hidden="true">
        <span style={fill} />
      </span>
    </span>
  );
}
