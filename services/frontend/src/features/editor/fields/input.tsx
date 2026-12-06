import { useId } from "react";
import type { Row } from "~/features/editor/session";
import { type FieldName, inputType, labels } from "./schema";
import { alternatives, display } from "./values";

interface Field {
  name: FieldName;
  value: unknown;
  options?: Row[];
  choices?: unknown;
  section?: string;
}

export function Input({ name, value, options, section, choices }: Field) {
  const id = useId();
  const label =
    name === "context" && section === "redacoes" ? "Textos motivadores" : labels[name];

  const type = inputType(name);

  if (name === "choices") {
    return (
      <fieldset>
        <legend>Alternativas</legend>
        {[...alternatives(value)].map(([letter, choice]) => (
          <label key={letter}>
            Alternativa {letter}
            <textarea
              name={`choice-${letter}`}
              rows={3}
              defaultValue={display(choice?.content)}
            />
          </label>
        ))}
      </fieldset>
    );
  }

  if (type === "textarea") {
    return (
      <label>
        {label}
        <textarea name={name} rows={6} defaultValue={display(value)} />
      </label>
    );
  }

  const entries = selectOptions(name, value, choices);
  if (entries) {
    const selected = name === "publication" ? "" : display(value);
    if (selected && !entries.some(([key]) => key === selected)) {
      entries.push([selected, selected]);
    }

    return (
      <label>
        {label}
        <select name={name} defaultValue={selected}>
          {entries.map(([key, text]) => (
            <option value={key} key={key}>
              {text}
            </option>
          ))}
        </select>
      </label>
    );
  }

  const relation = ["examId", "moduleId", "institutionId"].includes(name);

  return (
    <>
      <label>
        {label}
        <input
          name={name}
          type={type}
          list={relation ? id : undefined}
          defaultValue={display(value)}
        />
      </label>
      {relation && (
        <datalist id={id}>
          {options?.map((item) => (
            <option key={String(item.id)} value={String(item.id)}>
              {String(item.title ?? item.name ?? item.id)}
            </option>
          ))}
        </datalist>
      )}
    </>
  );
}

function selectOptions(name: FieldName, value: unknown, choices: unknown) {
  switch (name) {
    case "publication":
      return [
        ["", value ? "Manter publicada" : "Manter em rascunho"],
        value ? ["draft", "Retirar de publicação"] : ["publish", "Publicar aula"],
      ];
    case "kind":
      return [
        ["", "Manter formato padrão"],
        ["objetiva", "objetiva"],
        ["discursiva", "discursiva"],
      ];
    case "answer":
      return [
        ["", "Sem gabarito"],
        ...Array.from(alternatives(choices).keys(), (key) => [key, key]),
      ];
  }
}
