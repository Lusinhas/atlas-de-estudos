import { Data } from "~/features/study/layout";
import { QuestionGroup } from "~/features/study/questions";
import type { Challenge, CourseState } from "~/features/training/attempt/model";
import type { TrainingSession } from "~/features/training/attempt/session";
import { Meter, Outcome } from "~/features/training/tray";
import { Icon, Toast } from "~/ui/elements";
import { Crumb, type CrumbStep, PageHeader } from "~/ui/page";
import { useAttempt } from "./attempt";

interface Props {
  challenge: Challenge;
  session: TrainingSession;
  update: (next: CourseState) => void;
  trail: CrumbStep[];
}

export function ChallengePanel({ challenge, session, update, trail }: Props) {
  const attempt = useAttempt({ challenge, session, update });
  const { answers, quiz } = challenge;
  const total = quiz.items.length;
  const answered = quiz.items.filter((item) => answers[item.id]).length;

  return (
    <div className="st-swap">
      <Crumb trail={[...trail, { label: "Treino surpresa" }]} />
      <PageHeader
        area="training"
        title="Treino surpresa"
        description="Responda às três questões. Dois acertos liberam a disciplina."
      >
        <Data items={[["Revisão", challenge.title]]} />
      </PageHeader>
      <section
        className="sheet st-box st-quiz st-challenge"
        data-area="training"
        aria-labelledby="challenge-title"
      >
        <header className="sheet-head">
          <h2 id="challenge-title" className="st-box-title">
            <Icon name="exam" size={16} />
            {challenge.title}
          </h2>
          <Meter answered={answered} total={total} />
        </header>
        <Form challenge={challenge} attempt={attempt} missing={total - answered} />
      </section>
      <Toast message={attempt.message} dismiss={attempt.dismiss} tone="error" />
    </div>
  );
}

interface FormProps {
  challenge: Challenge;
  attempt: ReturnType<typeof useAttempt>;
  missing: number;
}

function Form({ challenge, attempt, missing }: FormProps) {
  const { answers, quiz } = challenge;

  return (
    <form
      className="st-quiz-form"
      onSubmit={(event) => {
        event.preventDefault();
        void attempt.correct();
      }}
    >
      <div className="sheet-body st-quiz-cards">
        {quiz.items.map((item, index) => (
          <QuestionGroup
            key={item.id}
            item={item}
            number={index + 1}
            total={quiz.items.length}
            disabled={attempt.busy}
            answer={attempt.pending[item.id] ?? answers[item.id]}
            result={attempt.results.find((result) => result.id === item.id)}
            select={(letter) => void attempt.choose(item.id, letter)}
          />
        ))}
        {attempt.feedback && (
          <Outcome results={attempt.results} total={quiz.items.length}>
            {attempt.feedback}
          </Outcome>
        )}
      </div>
      <Actions attempt={attempt} missing={missing} />
    </form>
  );
}

function Actions({ attempt, missing }: Omit<FormProps, "challenge">) {
  return (
    <footer className="sheet-foot st-quiz-actions">
      <p className="st-quiz-hint">{hint(missing)}</p>
      <button
        type="submit"
        className="button primary"
        disabled={missing > 0}
        aria-disabled={attempt.busy || attempt.saving}
        aria-busy={attempt.busy || undefined}
      >
        Corrigir respostas
      </button>
    </footer>
  );
}

function hint(missing: number) {
  if (!missing) {
    return "Tudo respondido. Corrija para ver o resultado.";
  }

  return missing === 1 ? "Falta 1 questão." : `Faltam ${missing} questões.`;
}
