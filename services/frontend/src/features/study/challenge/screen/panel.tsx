import { useState } from "react";
import type { Challenge, CourseState } from "~/features/study/challenge/attempt/model";
import type { TrainingSession } from "~/features/study/challenge/attempt/session";
import { QuestionGroup } from "~/features/study/questions";

export function ChallengePanel({
  challenge,
  session,
  update,
}: {
  challenge: Challenge;
  session: TrainingSession;
  update: (next: CourseState) => void;
}) {
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<{ id: string; letter: string } | null>(null);

  async function choose(id: string, letter: string) {
    setPending({ id, letter });
    setMessage("");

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

    try {
      update(await session.finish(challenge.id));
    } catch (error) {
      setMessage((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="st-paper st-assessment">
      <h1>Treino surpresa</h1>
      <h2>{challenge.title}</h2>
      <p>Responda às três questões. Dois acertos liberam a disciplina.</p>
      {challenge.quiz.items.map((item, i) => (
        <QuestionGroup
          key={item.id}
          item={item}
          number={i + 1}
          disabled={busy || !!pending}
          answer={pending?.id === item.id ? pending.letter : challenge.answers[item.id]}
          select={(letter) => {
            void choose(item.id, letter);
          }}
        />
      ))}
      <button
        type="button"
        className="st-btn st-primary"
        disabled={
          busy ||
          !!pending ||
          challenge.quiz.items.some((i) => !challenge.answers[i.id])
        }
        onClick={correct}
      >
        Corrigir respostas
      </button>
      <p role="status">{message}</p>
    </section>
  );
}
