import { type KeyboardEvent, useEffect, useState } from "react";
import type { described } from "~/features/editor/controls";
import { type Choice, cycle } from "./options";

interface ComboboxProps {
  id: string;
  typed: string;
  chosen: string;
  items: Choice[];
  type: (text: string) => void;
  pick: (choice: Choice) => void;
  required?: boolean;
  described: ReturnType<typeof described>;
}

export function Combobox(props: ComboboxProps) {
  const { id, items } = props;
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const list = `${id}-options`;
  const current = open && items[active] ? `${list}-${active}` : undefined;

  useEffect(() => {
    if (current) {
      document.getElementById(current)?.scrollIntoView({ block: "nearest" });
    }
  }, [current]);

  function choose(choice: Choice) {
    props.pick(choice);
    setOpen(false);
    setActive(-1);
  }

  function move(event: KeyboardEvent<HTMLInputElement>) {
    const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];

    if (step) {
      event.preventDefault();
      setOpen(true);
      setActive((index) => cycle(index, step, items.length));
    } else if (event.key === "Enter" && current) {
      event.preventDefault();
      choose(items[active]);
    } else if (event.key === "Escape" && open) {
      event.preventDefault();
      setOpen(false);
    }
  }

  return (
    <div className="editor-relation">
      <input
        id={id}
        type="text"
        role="combobox"
        autoComplete="off"
        aria-autocomplete="list"
        aria-expanded={open}
        aria-controls={list}
        aria-activedescendant={current}
        required={props.required}
        value={props.typed}
        onChange={(event) => {
          props.type(event.target.value);
          setOpen(true);
          setActive(-1);
        }}
        onClick={() => setOpen((shown) => !shown)}
        onBlur={() => setOpen(false)}
        onKeyDown={move}
        {...props.described}
      />
      <Options {...props} list={list} open={open} active={active} choose={choose} />
    </div>
  );
}

interface OptionsProps extends ComboboxProps {
  list: string;
  open: boolean;
  active: number;
  choose: (choice: Choice) => void;
}

function Options({ list, open, active, items, chosen, choose }: OptionsProps) {
  return (
    <div className="editor-relation-list" hidden={!open}>
      <div id={list} role="listbox">
        {items.map((choice, index) => (
          <button
            key={choice.id}
            id={`${list}-${index}`}
            type="button"
            role="option"
            tabIndex={-1}
            aria-selected={choice.id === chosen}
            data-active={index === active || undefined}
            onMouseDown={(event) => event.preventDefault()}
            onClick={() => choose(choice)}
          >
            <span className="editor-relation-title">{choice.title}</span>
            {choice.detail && (
              <span className="editor-relation-detail">{choice.detail}</span>
            )}
          </button>
        ))}
      </div>
      {!items.length && (
        <p className="editor-relation-none">
          Nenhum resultado. Digite outra parte do nome.
        </p>
      )}
    </div>
  );
}
