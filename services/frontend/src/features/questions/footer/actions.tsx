import { grade } from "~/features/questions/answer/grading";
import type { Question } from "~/features/questions/reader";
import type { useAttempt } from "~/features/questions/record";
import { Icon, usePress } from "~/ui/elements";
import { useAnimatedSize } from "~/ui/motion";
import { KeepNote, SignIn } from "~/ui/practice";
import { Review } from "./review";

type Attempt = ReturnType<typeof useAttempt>;

interface Props {
  question: Question;
  attempt: Attempt;
  path: string;
}

export function Actions({ question, attempt, path }: Props) {
  const empty = attempt.numeric ? !attempt.codes.length : !attempt.value;
  const blocked = empty || attempt.loading;
  const current =
    !empty &&
    attempt.result?.value === attempt.value &&
    attempt.result.correct === grade(question, attempt.value, attempt.self);
  const message = current ? "Salva no caderno" : guidance(question, attempt, empty);
  const label = attempt.numeric
    ? "Conferir soma"
    : attempt.result
      ? "Atualizar resposta"
      : "Registrar resposta";
  const footer = useAnimatedSize<HTMLElement>(`${attempt.loading}:${message}:${label}`);
  const submit = usePress<HTMLButtonElement>(!blocked && !attempt.saving);

  return (
    <footer ref={footer} className="pr-sheet-foot pr-answer-actions">
      {current && <KeepNote path={path} />}
      <p
        id="resposta-dica"
        className={current ? "pr-answer-hint pr-member" : "pr-answer-hint"}
      >
        <Icon name={current ? "notebook" : "edit"} size={18} />
        {attempt.loading && (
          <span className="pr-member">Consultando o seu caderno…</span>
        )}
        <span key={message} className={attempt.loading ? "pr-visitor" : "arrive"}>
          {message}
        </span>
      </p>
      <button
        type="button"
        className={current ? "button" : "button primary"}
        ref={submit}
        onClick={attempt.submit}
        disabled={blocked}
        aria-disabled={attempt.saving}
        aria-describedby={current ? undefined : "resposta-dica"}
      >
        <span key={label} className="arrive">
          {label}
        </span>
      </button>
      <Review
        marked={attempt.review}
        pending={attempt.loading}
        toggle={attempt.toggle}
      />
      {!current && <SignIn path={path} label="Entrar para salvar" />}
    </footer>
  );
}

function guidance(question: Question, attempt: Attempt, empty: boolean) {
  if (attempt.numeric) {
    if (empty) {
      return "Marque as proposições corretas.";
    }

    const count = attempt.codes.length;

    return count === 1 ? "1 proposição marcada" : `${count} proposições marcadas`;
  }

  if (!question.choices?.length) {
    return empty ? "Escreva sua resposta." : "Resposta preenchida";
  }

  return empty ? "Marque uma alternativa." : `Alternativa ${attempt.choice} marcada`;
}
