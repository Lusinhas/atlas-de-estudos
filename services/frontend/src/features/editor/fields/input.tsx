import { useId } from "react";
import type { Row } from "~/features/editor/session";
import { labels, structured } from "./schema";
import { display } from "./values";

interface Field {
  name: string;
  value: unknown;
  options?: Row[];
  section?: string;
}

export function Input({ name, value, options, section }: Field) {
  const id = useId();
  const label =
    name === "context" && section === "redacoes" ? "Textos motivadores" : labels[name];

  if (name === "choices") {
    const list: Row[] = Array.isArray(value) ? value : [];
    const letters = new Set([
      "A",
      "B",
      "C",
      "D",
      "E",
      ...list.map((c) => String(c.letter)),
    ]);

    return (
      <fieldset>
        <legend>Alternativas</legend>
        {Array.from(letters).map((letter) => (
          <label key={letter}>
            Alternativa {letter}
            <textarea
              name={`choice-${letter}`}
              rows={3}
              defaultValue={display(list.find((c) => c.letter === letter)?.content)}
            />
          </label>
        ))}
      </fieldset>
    );
  }

  if (structured.includes(name)) {
    return (
      <label>
        {label}
        <textarea name={name} rows={6} defaultValue={display(value)} />
      </label>
    );
  }

  if (["kind", "answer", "publication"].includes(name)) {
    const publication = name === "publication";
    const choices = publication
      ? [
          ["", value ? "Manter publicada" : "Manter em rascunho"],
          value ? ["draft", "Retirar de publicação"] : ["publish", "Publicar aula"],
        ]
      : name === "kind"
        ? [
            ["", "Manter formato padrão"],
            ["objetiva", "objetiva"],
            ["discursiva", "discursiva"],
          ]
        : [["", "Sem gabarito"], ...["A", "B", "C", "D", "E"].map((key) => [key, key])];

    return (
      <label>
        {label}
        <select name={name} defaultValue={publication ? "" : display(value)}>
          {choices.map(([key, text]) => (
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
          type={["number", "year"].includes(name) ? "number" : "text"}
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
