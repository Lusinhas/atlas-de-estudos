import { type FormEvent, useState } from "react";
import { Button } from "../../../ui/styles";
import { identifier, integer, type RecordData } from "../data";
import { Item } from "./item";
import { submitAssessment } from "./request";

interface Props {
  endpoint: string;
  version: string;
  items: RecordData[];
}

export function Practice({ endpoint, version, items }: Props) {
  const [selected, select] = useState<Record<string, string>>({});
  const [result, setResult] = useState<RecordData>();
  const [error, setError] = useState("");
  const [busy, wait] = useState(false);
  const questions = items.map((item) => ({ id: identifier(item.id), item }));
  const answers = questions.map(({ id }) => ({ id, choice: selected[id] ?? "" }));

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    wait(true);
    setError("");
    const result = await submitAssessment(endpoint, version, answers);
    setResult(result.data);
    setError(result.error ?? "");
    wait(false);
  }

  return (
    <form className="study-answer" onSubmit={submit}>
      {questions.map(({ id, item }, index) => (
        <Item
          key={id || index}
          item={item}
          ordinal={index + 1}
          selected={selected[id] ?? ""}
          onSelect={(choice) => {
            setResult(undefined);
            select((previous) => ({ ...previous, [id]: choice }));
          }}
        />
      ))}
      <Button
        type="submit"
        disabled={busy || answers.some(({ id, choice }) => !id || !choice)}
      >
        {busy ? "Corrigindo…" : "Corrigir aferição"}
      </Button>
      {error ? <p role="alert">{error}</p> : null}
      {result ? (
        <p role="status">
          Acertos: {integer(result.correct)} de {integer(result.total)}.
        </p>
      ) : null}
    </form>
  );
}
