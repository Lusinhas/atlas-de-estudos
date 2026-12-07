import { useId } from "react";
import { alternatives, display } from "~/features/editor/fields/blocks";
import { type FieldName, fieldSpan } from "~/features/editor/fields/schema";
import type { Row } from "~/features/editor/session/state";
import { roles, type StudentRole } from "~/features/identity/session";
import { Control, described, type Wrapper } from "./field";

export type Entry = [string, string];

interface SelectProps extends Wrapper {
  name: FieldName;
  entries: Entry[];
  value: unknown;
  required?: boolean;
}

export function Select(props: SelectProps) {
  const { id, label, name, entries, value, required, hint, problem } = props;
  const selected = name === "publication" ? "" : display(value);
  const known = !selected || entries.some(([key]) => key === selected);
  const options = known ? entries : [...entries, [selected, selected] as Entry];
  const wrapper = { id, label, hint, problem, span: fieldSpan(name) };

  return (
    <Control {...wrapper}>
      <select
        id={id}
        name={name}
        defaultValue={selected}
        required={required}
        {...described(id, hint, problem)}
      >
        {options.map(([key, text]) => (
          <option value={key} key={key}>
            {text}
          </option>
        ))}
      </select>
    </Control>
  );
}

export function selectOptions(
  name: FieldName,
  value: unknown,
  choices: unknown,
  options: Row[] = [],
): Entry[] | undefined {
  switch (name) {
    case "publication":
      return [
        ["", value ? "Manter publicada" : "Manter em rascunho"],
        value ? ["draft", "Retirar de publicação"] : ["publish", "Publicar aula"],
      ];
    case "kind":
      return [
        ["", "Manter formato padrão"],
        ["objetiva", "Objetiva"],
        ["discursiva", "Discursiva"],
      ];
    case "answer":
      return [
        ["", "Sem gabarito"],
        ...Array.from(alternatives(choices).keys(), (key): Entry => [key, key]),
      ];
    case "area":
      return [["", "Escolha uma categoria"], ...entries(options, "slug", "name")];
    case "courseId":
      return [["", "Escolha uma disciplina"], ...entries(options, "id", "title")];
  }
}

function entries(options: Row[], key: string, text: string) {
  return options.map(
    (item): Entry => [String(item[key]), String(item[text] ?? item[key])],
  );
}

export function Role({ value = "student" }: { value?: StudentRole }) {
  const id = useId();

  return (
    <Control id={id} label="Cargo">
      <select id={id} name="role" defaultValue={value}>
        {Object.entries(roles).map(([role, label]) => (
          <option key={role} value={role}>
            {label}
          </option>
        ))}
      </select>
    </Control>
  );
}
