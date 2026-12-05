import { type FormEvent, useState } from "react";
import { useLocation } from "react-router";
import { Button } from "../../../ui/styles";
import { identifier, type RecordData, text, useSaved } from "../data";
import { choices, feedback, grade } from "./grading";
import { Alternatives } from "./options";
import { Review } from "./review";

export function Answer({
  question,
  assets,
  title,
}: {
  question: RecordData;
  assets: unknown;
  title: string;
}) {
  const { pathname } = useLocation();
  const saved = useSaved("answer", identifier(question.id));
  const [choice, select] = useState<string>();
  const [writing, type] = useState<string>();
  const [notice, setNotice] = useState("");
  const [pending, setPending] = useState(false);
  const [incorrect, setIncorrect] = useState(false);
  const options = choices(question);
  const selected = saved.closed ? "" : (choice ?? text(saved.value.choice));
  const draft = saved.closed ? "" : (writing ?? text(saved.value.text));

  function reset() {
    setNotice("");
    setIncorrect(false);
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    reset();
    const result = grade(question, options, selected);
    const success = await saved.save({
      title,
      href: pathname,
      answeredAt: new Date().toISOString(),
      correct: result,
      ...(options.length ? { choice: selected } : { text: draft }),
    });

    if (success) {
      setIncorrect(result === false);
      setNotice(feedback(result));
    }

    setPending(false);
  }

  return (
    <>
      <form className="study-answer" onSubmit={submit}>
        {options.length ? (
          <Alternatives
            choices={options}
            selected={selected}
            disabled={pending || saved.closed}
            assets={assets}
            onSelect={(value) => {
              select(value);
              reset();
            }}
          />
        ) : (
          <label className="study-field">
            Escreva sua resposta
            <textarea
              value={draft}
              disabled={pending || saved.closed}
              onChange={(event) => {
                type(event.target.value);
                reset();
              }}
            />
          </label>
        )}
        <Button
          type="submit"
          disabled={
            !saved.ready || pending || !(options.length ? selected : draft.trim())
          }
        >
          {pending ? "Salvando…" : "Registrar resposta"}
        </Button>
        {notice ? <p role="status">{notice}</p> : null}
        {saved.error ? <p role="alert">{saved.error}</p> : null}
      </form>
      {incorrect && saved.owner ? (
        <Review question={question} title={title} href={pathname} owner={saved.owner} />
      ) : null}
    </>
  );
}
