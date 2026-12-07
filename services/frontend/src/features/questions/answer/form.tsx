import { useState } from "react";
import type { Question } from "~/features/questions/reader";
import { Feedback, useAttempt, Written } from "~/features/questions/record";
import { AtlasIcon, Toast, usePress } from "~/ui/elements";
import { Alternatives, SumChoices } from "./choices";
import { acceptedLetters } from "./grading";
import { Reason } from "./reason";

interface ReviewProps {
  marked: boolean;
  toggle: (marked: boolean) => void;
}

export function Answer({ question: q }: { question: Question }) {
  const attempt = useAttempt(q);
  const blocked = attempt.numeric ? !attempt.codes.length : !attempt.value;
  const submit = usePress<HTMLButtonElement>(!blocked && !attempt.saving);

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
          incorrect={
            attempt.result?.correct === false ? attempt.result.value : undefined
          }
        />
      ) : (
        <Written {...attempt} />
      )}
      <div className="pr-actions pr-answer-actions">
        <button
          type="button"
          className="button primary"
          ref={submit}
          onClick={attempt.submit}
          disabled={blocked}
          aria-disabled={attempt.saving}
        >
          {attempt.numeric
            ? "Conferir soma"
            : attempt.result
              ? "Atualizar resposta"
              : "Registrar resposta"}
        </button>
        <Review marked={attempt.review} toggle={attempt.toggle} />
      </div>
      <Feedback question={q} {...attempt} />
      <Toast message={attempt.error} tone="error" dismiss={attempt.dismissError} />
      {attempt.result?.correct === false && (
        <div className="pr-answer-reveal">
          <div>
            <Reason id={q.id} />
          </div>
        </div>
      )}
    </div>
  );
}

function Review({ marked, toggle }: ReviewProps) {
  const control = usePress<HTMLLabelElement>(true);
  const [stamped, stamp] = useState(false);

  return (
    <label
      className="button pr-review"
      ref={control}
      data-motion={stamped || undefined}
    >
      <input
        type="checkbox"
        checked={marked}
        onChange={(event) => {
          stamp(true);
          toggle(event.target.checked);
        }}
      />
      <AtlasIcon name={marked ? "check" : "bookmark"} size={16} />
      Revisar depois
    </label>
  );
}
