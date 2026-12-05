import { useEffect, useId, useState } from "react";
import { adminJson } from "../../client";
import type { Field } from "../data";

type Choice = { id: string; name?: string; title?: string; year?: number };

export function RecordOptions({
  field,
  text,
  inputId,
}: {
  field: Field;
  text: string;
  inputId: string;
}) {
  const id = useId();
  const [choices, setChoices] = useState<Choice[]>([]);

  useEffect(() => {
    if (!field.options) {
      return;
    }
    const task = new AbortController();

    void adminJson<Choice[] | { items: Choice[] }>(`${field.options}?pageSize=100`, {
      signal: task.signal,
    }).then(
      (result) => {
        if (!task.signal.aborted) {
          setChoices(Array.isArray(result) ? result : (result.items ?? []));
        }
      },
      () => undefined,
    );

    return () => task.abort();
  }, [field.options]);

  return (
    <>
      <input
        id={inputId}
        name={field.key}
        list={id}
        defaultValue={text}
        required={field.required}
        maxLength={160}
        autoComplete="off"
      />
      <datalist id={id}>
        {choices.map((choice) => (
          <option key={choice.id} value={choice.id}>
            {[choice.title ?? choice.name, choice.year].filter(Boolean).join(" · ")}
          </option>
        ))}
      </datalist>
    </>
  );
}
