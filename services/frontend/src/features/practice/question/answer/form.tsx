import type { Question } from "~/features/practice/question/reader";
import { Feedback, useAttempt, Written } from "~/features/practice/question/record";
import { Icon } from "~/ui/elements";
import { Alternatives, SumChoices } from "./choices";
import { acceptedLetters } from "./grading";
import { Reason } from "./reason";

export function Answer({ question: q }: { question: Question }) {
  const attempt = useAttempt(q);
  const blocked = attempt.numeric ? !attempt.codes.length : !attempt.value;

  return (
    <div className="pr-answer">
      {attempt.numeric ? (
        <SumChoices question={q} selected={attempt.codes} change={attempt.select} />
      ) : q.choices?.length ? (
        <Alternatives
          choices={q.choices}
          selected={attempt.choice}
          onChange={attempt.choose}
          keys={attempt.result?.correct != null ? acceptedLetters(q) : undefined}
        />
      ) : (
        <Written {...attempt} />
      )}
      <div className="pr-actions">
        <button
          type="button"
          className="pr-button primary"
          onClick={attempt.submit}
          disabled={attempt.saving || blocked}
        >
          <Icon name="check" size={17} />
          {attempt.numeric
            ? "Conferir soma"
            : attempt.result
              ? "Atualizar resposta"
              : "Registrar resposta"}
        </button>
        <label>
          <input
            type="checkbox"
            checked={attempt.review}
            onChange={(event) => attempt.toggle(event.target.checked)}
          />
          <Icon name="bookmark" size={16} />
          Revisar depois
        </label>
      </div>
      <Feedback question={q} {...attempt} />
      {attempt.result?.correct === false && <Reason id={q.id} />}
    </div>
  );
}
