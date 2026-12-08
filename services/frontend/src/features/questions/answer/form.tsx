import { type ReactNode, useState } from "react";
import type { Question } from "~/features/questions/reader";
import { Feedback, useAttempt, Written } from "~/features/questions/record";
import { Icon, Toast, usePress } from "~/ui/elements";
import { KeepNote, SignIn } from "~/ui/practice";
import { Alternatives, SumChoices } from "./choices";
import { acceptedLetters } from "./grading";
import { Reason } from "./reason";

type Attempt = ReturnType<typeof useAttempt>;

interface ReviewProps {
  marked: boolean;
  pending: boolean;
  toggle: (marked: boolean) => void;
}

const consulting = "Consultando o seu caderno…";

export function Answer({ question: q, path }: { question: Question; path: string }) {
  const attempt = useAttempt(q);

  return (
    <div className="pr-answer">
      <Choices q={q} attempt={attempt} />
      <Feedback question={q} {...attempt} />
      {attempt.result?.correct === false && (
        <div className="pr-answer-reveal pr-member">
          <div>
            <Reason id={q.id} />
          </div>
        </div>
      )}
      {attempt.result && (
        <div className="pr-answer-reveal pr-visitor">
          <div>
            <KeepNote path={path} />
          </div>
        </div>
      )}
      <Actions attempt={attempt} hint={pending(q, attempt.numeric)}>
        <Review
          marked={attempt.review}
          pending={attempt.loading}
          toggle={attempt.toggle}
        />
        <SignIn path={path} label="Entrar para salvar" />
      </Actions>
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

function pending(q: Question, numeric: boolean) {
  if (numeric) {
    return "Marque as proposições corretas.";
  }

  return q.choices?.length ? "Escolha uma alternativa." : "Escreva sua resposta.";
}

function Actions({
  attempt,
  hint,
  children,
}: {
  attempt: Attempt;
  hint: string;
  children: ReactNode;
}) {
  const empty = attempt.numeric ? !attempt.codes.length : !attempt.value;
  const blocked = empty || attempt.loading;
  const submit = usePress<HTMLButtonElement>(!blocked && !attempt.saving);
  const label = attempt.numeric
    ? "Conferir soma"
    : attempt.result
      ? "Atualizar resposta"
      : "Registrar resposta";

  return (
    <footer className="pr-sheet-foot pr-answer-actions">
      <button
        type="button"
        className={attempt.result ? "button" : "button primary"}
        ref={submit}
        onClick={attempt.submit}
        disabled={blocked}
        aria-disabled={attempt.saving}
        aria-describedby={blocked ? "resposta-pendente" : undefined}
      >
        <span key={label} className="arrive">
          {label}
        </span>
      </button>
      {blocked && (
        <p id="resposta-pendente" className="pr-answer-hint arrive">
          <Pending loading={attempt.loading} hint={empty ? hint : ""} />
        </p>
      )}
      {children}
    </footer>
  );
}

function Pending({ loading, hint }: { loading: boolean; hint: string }) {
  if (!loading) {
    return hint;
  }

  return (
    <>
      <span className="pr-member">{consulting}</span>
      {hint && <span className="pr-visitor">{hint}</span>}
    </>
  );
}

function Review({ marked, pending, toggle }: ReviewProps) {
  const control = usePress<HTMLLabelElement>(!pending);
  const [stamped, stamp] = useState(false);

  return (
    <label
      className="button pr-review pr-member"
      ref={control}
      data-motion={stamped || undefined}
      aria-disabled={pending || undefined}
    >
      <input
        type="checkbox"
        checked={marked}
        disabled={pending}
        onChange={(event) => {
          stamp(true);
          toggle(event.target.checked);
        }}
      />
      <Icon name={marked ? "check" : "bookmark"} size={16} />
      <span className="pr-review-label">Revisar depois</span>
    </label>
  );
}
