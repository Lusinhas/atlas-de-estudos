import { useEffect, useState } from "react";
import { Control, described } from "~/features/editor/controls";
import { display } from "~/features/editor/fields/blocks";
import type { Row } from "~/features/editor/session/state";
import { Combobox } from "./list";
import { type Choice, choices, filter, labelOf, resolve } from "./options";
import { useCurrent, useMatches } from "./search";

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

const guide = "Escolha na lista ou digite parte do nome para buscar.";

export function Relation(props: RelationProps) {
  const { id, label, name, problem, required } = props;
  const value = display(props.value);
  const [chosen, setChosen] = useState(value);
  const [typed, setTyped] = useState(() => labelOf(choices(props.options), value));
  const current = useCurrent(name, value, props.options);
  const rows = useMatches(name, typed, [...(props.options ?? []), ...wrap(current)]);
  const list = choices(rows);
  const hint = list.some((choice) => choice.id === chosen) ? undefined : guide;

  useEffect(() => {
    if (current) {
      setTyped((shown) =>
        shown === value ? labelOf(choices([current]), value) : shown,
      );
    }
  }, [current, value]);

  function type(text: string) {
    setTyped(text);
    setChosen(resolve(list, text));
  }

  function pick(choice: Choice) {
    setTyped(choice.label);
    setChosen(choice.id);
  }

  return (
    <Control id={id} label={label} span={props.span} hint={hint} problem={problem}>
      <Combobox
        id={id}
        typed={typed}
        chosen={chosen}
        items={filter(list, typed, chosen)}
        type={type}
        pick={pick}
        required={required}
        described={described(id, hint, problem)}
      />
      <input type="hidden" name={name} value={chosen} />
    </Control>
  );
}

function wrap(row?: Row) {
  return row ? [row] : [];
}
