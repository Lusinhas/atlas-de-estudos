import { useId } from "react";
import { Choices, Control, Select, selectOptions } from "~/features/editor/controls";
import type { Row } from "~/features/editor/session/state";
import { display } from "./blocks";
import { type FieldName, fieldRows, fieldSpan, inputType, labels } from "./schema";

interface Source {
  name: FieldName;
  value: unknown;
  options?: Row[];
  choices?: unknown;
  section?: string;
}

const relations = new Set<FieldName>(["examId", "moduleId", "institutionId"]);
const codes = new Set<FieldName>([...relations, "slug", "code"]);

export function Input({ name, value, options, section, choices }: Source) {
  const id = useId();
  const label =
    name === "context" && section === "redacoes" ? "Textos de apoio" : labels[name];
  const entries = selectOptions(name, value, choices);

  if (name === "choices") {
    return <Choices id={id} value={value} />;
  }

  if (entries) {
    return <Select id={id} label={label} name={name} entries={entries} value={value} />;
  }

  if (inputType(name) === "textarea") {
    return (
      <Control id={id} label={label} span={fieldSpan(name)}>
        <textarea
          id={id}
          name={name}
          rows={fieldRows(name)}
          defaultValue={display(value)}
        />
      </Control>
    );
  }

  return <Text id={id} label={label} name={name} value={value} options={options} />;
}

function Text({
  id,
  label,
  name,
  value,
  options,
}: Source & { id: string; label: string }) {
  const relation = relations.has(name);
  const list = relation ? `${id}-options` : undefined;
  const hint = relation ? "Escolha na lista ou cole o identificador." : undefined;

  return (
    <Control id={id} label={label} span={fieldSpan(name)} hint={hint}>
      <input
        id={id}
        name={name}
        type={inputType(name)}
        className={codes.has(name) ? "editor-code" : undefined}
        list={list}
        aria-describedby={hint && `${id}-hint`}
        defaultValue={display(value)}
      />
      {list && (
        <datalist id={list}>
          {options?.map((item) => (
            <option key={String(item.id)} value={String(item.id)}>
              {String(item.title ?? item.name ?? item.id)}
            </option>
          ))}
        </datalist>
      )}
    </Control>
  );
}
