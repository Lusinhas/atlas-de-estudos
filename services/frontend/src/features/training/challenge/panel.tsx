import { amount } from "~/features/study/course";
import { Banner, Facts, Trail } from "~/features/study/layout";
import { QuestionGroup } from "~/features/study/questions";
import type { Challenge, CourseState } from "~/features/training/attempt/model";
import type { TrainingSession } from "~/features/training/attempt/session";
import { AtlasIcon, Toast } from "~/ui/elements";
import { useAttempt } from "./attempt";
import type { Origin } from "./guard";

interface Props {
  challenge: Challenge;
  session: TrainingSession;
  update: (next: CourseState) => void;
  section: Origin;
}

export function ChallengePanel({ challenge, session, update, section }: Props) {
  const attempt = useAttempt(challenge, session, update);
  const { answers, quiz } = challenge;
  const missing = quiz.items.some((item) => !answers[item.id]);

  return (
    <div className="st-swap">
      <Trail items={[["Início", "/"], section, ["Treino surpresa"]]} />
      <Banner
        area="training"
        eyebrow="Revisão da disciplina"
        title="Treino surpresa"
        description="Responda às três questões. Dois acertos liberam a disciplina."
      />
      <section
        className="st-panel st-challenge"
        data-area="training"
        aria-labelledby="challenge-title"
      >
        <header className="st-head">
          <h2 id="challenge-title">
            <AtlasIcon name="exam" size={16} />
            {challenge.title}
          </h2>
          <Facts items={[amount(quiz.items.length, "questão", "questões")]} />
        </header>
        <div className="st-challenge-body">
          {quiz.items.map((item, index) => (
            <QuestionGroup
              key={item.id}
              item={item}
              number={index + 1}
              disabled={attempt.busy}
              answer={attempt.pending[item.id] ?? answers[item.id]}
              result={attempt.results.find((result) => result.id === item.id)}
              select={(letter) => {
                void attempt.choose(item.id, letter);
              }}
            />
          ))}
        </div>
        <footer className="st-challenge-foot">
          <button
            type="button"
            className="button primary"
            disabled={missing}
            aria-disabled={attempt.busy || attempt.saving}
            onClick={attempt.correct}
          >
            Corrigir respostas
          </button>
          <p role="status">{attempt.feedback}</p>
        </footer>
      </section>
      <Toast message={attempt.message} dismiss={attempt.dismiss} tone="error" />
    </div>
  );
}
