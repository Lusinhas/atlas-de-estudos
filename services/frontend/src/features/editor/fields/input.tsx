import { useId } from "react";
import {
  Choices,
  Control,
  described,
  Select,
  selectOptions,
} from "~/features/editor/controls";
import { Relation } from "~/features/editor/relation";
import type { Row } from "~/features/editor/session/state";
import { Texts } from "~/features/editor/texts";
import { display } from "./blocks";
import { type FieldName, fieldLabel, fieldRows, inputType } from "./schema";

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
  span?: string;
}

type TextProps = Source & { id: string; label: string };

const relations = new Set<FieldName>(["examId", "moduleId", "institutionId"]);
const codes = new Set<FieldName>(["slug", "code"]);

export function Input(props: Source) {
  const { name, value, options, resource, hint, problem, required, span } = props;
  const id = useId();
  const label = fieldLabel(name, resource);
  const entries = selectOptions(name, value, options);

  if (name === "choices") {
    return <Choices id={id} value={value} answer={props.answer} />;
  }

  if (entries) {
    const select = { id, label, name, entries, value, required, hint, problem, span };

    return <Select {...select} />;
  }

  if (name === "context" && resource === "essays") {
    return (
      <Texts
        id={id}
        label={label}
        name={name}
        value={value}
        span={span}
        problem={problem}
      />
    );
  }

  if (relations.has(name)) {
    return <Relation {...props} id={id} label={label} />;
  }

  if (inputType(name) === "textarea" || inputType(name) === "memo") {
    return (
      <Control id={id} label={label} span={span} problem={problem}>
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
  const { id, label, name, value, hint, problem, required, locked, span } = props;
  const number = inputType(name) === "number";

  return (
    <Control id={id} label={label} span={span} hint={hint} problem={problem}>
      <input
        id={id}
        name={name}
        type={inputType(name)}
        inputMode={number ? "numeric" : undefined}
        className={codes.has(name) ? "editor-code" : undefined}
        required={required}
        readOnly={locked}
        defaultValue={display(value)}
        {...described(id, hint, problem)}
      />
    </Control>
  );
}
