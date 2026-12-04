import type { SurpriseChallenge } from "@atlas/notebook";
import { useId } from "react";
import { Icon } from "@/ui";

export function Progress({ challenge }: { challenge: SurpriseChallenge }) {
  const id = useId();
  const total = challenge.itemIds.length;
  const answered = challenge.itemIds.filter((item) =>
    Boolean(challenge.answers[item]),
  ).length;

  return (
    <header className="trainingProgress">
      <div className="trainingIdentity">
        <span className="trainingMark">
          <Icon name="track" size={23} />
        </span>
        <div>
          <h1>Treino surpresa</h1>
          <p>{challenge.title}</p>
        </div>
      </div>
      <div className="trainingCounter">
        <label htmlFor={id}>
          Respondidas{" "}
          <strong>
            {answered} de {total}
          </strong>
        </label>
        <progress id={id} max={total} value={answered} />
        <p>Dois acertos liberam a disciplina.</p>
      </div>
    </header>
  );
}
