import { useState } from "react";
import { Control, described } from "~/features/editor/controls";
import { display } from "~/features/editor/fields/blocks";
import type { Row } from "~/features/editor/session/state";
import { type Choice, choices, labelOf, resolve } from "./options";

interface RelationProps {
  id: string;
  label: string;
  name: string;
  value: unknown;
  options?: Row[];
  span?: string;
  problem?: string;
  required?: boolean;
}

const guide = "Escolha na lista ou cole o identificador.";

export function Relation(props: RelationProps) {
  const { id, label, name, problem, required } = props;
  const list = choices(props.options);
  const [typed, setTyped] = useState(() => labelOf(list, display(props.value)));
  const chosen = resolve(list, typed);
  const hint = linked(list, chosen) ? `Identificador: ${chosen}` : guide;

  return (
    <Control id={id} label={label} span={props.span} hint={hint} problem={problem}>
      <input
        id={id}
        type="text"
        list={`${id}-options`}
        autoComplete="off"
        required={required}
        value={typed}
        onChange={(event) => setTyped(event.target.value)}
        {...described(id, hint, problem)}
      />
      <input type="hidden" name={name} value={chosen} />
      <datalist id={`${id}-options`}>
        {list.map((choice) => (
          <option key={choice.id} value={choice.label} label={choice.id} />
        ))}
      </datalist>
    </Control>
  );
}

function linked(list: Choice[], id: string) {
  return list.some((choice) => choice.id === id);
}
