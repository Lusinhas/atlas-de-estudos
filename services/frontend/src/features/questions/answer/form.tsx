import { Actions } from "~/features/questions/footer";
import type { Question } from "~/features/questions/reader";
import { Feedback, useAttempt, Written } from "~/features/questions/record";
import { Fold, Toast } from "~/ui/elements";
import { Alternatives, SumChoices } from "./choices";
import { acceptedLetters } from "./grading";
import { Reason } from "./reason";

type Attempt = ReturnType<typeof useAttempt>;

export function Answer({ question: q, path }: { question: Question; path: string }) {
  const attempt = useAttempt(q);

  return (
    <div className="pr-answer">
      <Choices q={q} attempt={attempt} />
      <Feedback question={q} {...attempt} />
      <Fold
        open={attempt.result?.correct === false}
        className="pr-answer-reveal pr-member"
      >
        <Reason id={q.id} />
      </Fold>
      <Actions question={q} attempt={attempt} path={path} />
      <Toast message={attempt.error} tone="error" dismiss={attempt.dismissError} />
    </div>
  );
}

function Choices({ q, attempt }: { q: Question; attempt: Attempt }) {
  if (attempt.numeric) {
    return <SumChoices question={q} selected={attempt.codes} change={attempt.select} />;
  }

  if (!q.choices?.length) {
    return <Written {...attempt} />;
  }

  const graded = attempt.result?.correct != null;

  return (
    <Alternatives
      choices={q.choices}
      selected={attempt.choice}
      onChange={attempt.choose}
      keys={graded ? acceptedLetters(q) : undefined}
      incorrect={attempt.result?.correct === false ? attempt.result.value : undefined}
    />
  );
}
