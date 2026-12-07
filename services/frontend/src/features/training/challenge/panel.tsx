import { useState } from "react";
import { Banner, Trail } from "~/features/study/layout";
import { QuestionGroup } from "~/features/study/questions";
import { RetryChallenge } from "~/features/training/attempt/grading";
import type { Challenge, CourseState } from "~/features/training/attempt/model";
import type { TrainingSession } from "~/features/training/attempt/session";
import { Toast } from "~/ui/elements";
import type { Origin } from "./guard";

interface Props {
  challenge: Challenge;
  session: TrainingSession;
  update: (next: CourseState) => void;
  section: Origin;
}

export function ChallengePanel({ challenge, session, update, section }: Props) {
  const [message, setMessage] = useState("");
  const [feedback, setFeedback] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ id: string; letter: string } | null>(null);
  const missing = challenge.quiz.items.some((item) => !challenge.answers[item.id]);

  async function choose(id: string, letter: string) {
    setPending({ id, letter });
    setMessage("");
    setFeedback("");

    try {
      update(await session.answer(challenge.id, id, letter));
    } catch {
      setMessage("Não foi possível salvar a escolha.");
    } finally {
      setPending(null);
    }
  }

  async function correct() {
    setBusy(true);
    setMessage("");
    setFeedback("");

    try {
      update(await session.finish(challenge.id));
    } catch (error) {
      if (error instanceof RetryChallenge) {
        setFeedback(error.message);
      } else {
        setMessage("Não foi possível corrigir. Tente novamente.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="st-swap">
      <Trail items={[["Início", "/"], section, ["Treino surpresa"]]} />
      <Banner
        area="training"
        eyebrow="Revisão da disciplina"
        title="Treino surpresa"
        description="Responda às três questões. Dois acertos liberam a disciplina."
      />
      <section className="panel st-challenge" aria-labelledby="challenge-title">
        <h2 id="challenge-title">{challenge.title}</h2>
        {challenge.quiz.items.map((item, index) => (
          <QuestionGroup
            key={item.id}
            item={item}
            number={index + 1}
            disabled={busy || !!pending}
            answer={
              pending?.id === item.id ? pending.letter : challenge.answers[item.id]
            }
            select={(letter) => {
              void choose(item.id, letter);
            }}
          />
        ))}
        <footer className="actions">
          <button
            type="button"
            className="button primary"
            disabled={busy || !!pending || missing}
            onClick={correct}
          >
            Corrigir respostas
          </button>
          <p role="status">{feedback}</p>
        </footer>
      </section>
      <Toast message={message} dismiss={() => setMessage("")} tone="error" />
    </div>
  );
}
