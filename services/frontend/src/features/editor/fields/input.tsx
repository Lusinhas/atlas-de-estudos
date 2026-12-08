import { useId } from "react";
import {
  Choices,
  Control,
  described,
  Select,
  selectOptions,
} from "~/features/editor/controls";
import { institution, text } from "~/features/editor/records/display";
import type { Row } from "~/features/editor/session/state";
import { display } from "./blocks";
import { type FieldName, fieldLabel, fieldRows, fieldSpan, inputType } from "./schema";

interface Source {
  name: FieldName;
  value: unknown;
  options?: Row[];
  answer?: unknown;
  resource?: string;
  hint?: string;
  problem?: string;
  required?: boolean;
  locked?: boolean;
}

type TextProps = Source & { id: string; label: string };

const relations = new Set<FieldName>(["examId", "moduleId", "institutionId"]);
const codes = new Set<FieldName>([...relations, "slug", "code"]);

export function Input(props: Source) {
  const { name, value, options, resource, hint, problem, required } = props;
  const id = useId();
  const label = fieldLabel(name, resource);
  const entries = selectOptions(name, value, options);

  if (name === "choices") {
    return <Choices id={id} value={value} answer={props.answer} />;
  }

  if (entries) {
    const select = { id, label, name, entries, value, required, hint, problem };

    return <Select {...select} />;
  }

  if (inputType(name) === "textarea" || inputType(name) === "memo") {
    return (
      <Control id={id} label={label} span={fieldSpan(name)} problem={problem}>
        <textarea
          id={id}
          name={name}
          rows={fieldRows(name)}
          required={required}
          defaultValue={display(value)}
          {...described(id, undefined, problem)}
        />
      </Control>
    );
  }

  return <Text {...props} id={id} label={label} />;
}

function Text(props: TextProps) {
  const { id, label, name, value, options, problem, required, locked } = props;
  const list = relations.has(name) ? `${id}-options` : undefined;
  const hint = list ? relationHint(value, options) : props.hint;

  return (
    <Control id={id} label={label} span={fieldSpan(name)} hint={hint} problem={problem}>
      <input
        id={id}
        name={name}
        type={inputType(name)}
        className={codes.has(name) ? "editor-code" : undefined}
        list={list}
        required={required}
        readOnly={locked}
        defaultValue={display(value)}
        {...described(id, hint, problem)}
      />
      {list && (
        <datalist id={list}>
          {options?.map((item) => (
            <option key={String(item.id)} value={String(item.id)}>
              {optionLabel(item)}
            </option>
          ))}
        </datalist>
      )}
    </Control>
  );
}

function relationHint(value: unknown, options?: Row[]) {
  const current = options?.find((item) => String(item.id) === display(value));
  const guide = "Escolha na lista ou cole o identificador.";

  return current ? `Vinculada a ${optionLabel(current)}. ${guide}` : guide;
}

function optionLabel(item: Row) {
  const title = String(item.title ?? item.name ?? item.id);
  const source = [institution(item), text(item.year)].filter(Boolean).join(" ");

  if (item.courseTitle) {
    return `${title} · ${String(item.courseTitle)}`;
  }

  return source ? `${title} (${source})` : title;
}
