import { useState } from "react";
import { Problem } from "~/features/editor/controls";
import { display } from "~/features/editor/fields/blocks";
import { Icon } from "~/ui/elements";
import { Item } from "./item";
import { blank, join, split, type Text, writable } from "./model";

interface TextsProps {
  id: string;
  label: string;
  name: string;
  value: unknown;
  span?: string;
  problem?: string;
}

export function Texts({ id, label, name, value, span, problem }: TextsProps) {
  const [texts, setTexts] = useState(() => start(value));
  const [dirty, setDirty] = useState(false);
  const output = dirty ? JSON.stringify(join(texts)) : display(value);

  function update(next: Text[]) {
    setTexts(next);
    setDirty(true);
  }

  return (
    <fieldset
      className={span ? `editor-texts ${span}` : "editor-texts"}
      aria-describedby={`${id}-ajuda`}
    >
      <legend>{label}</legend>
      <p className="hint" id={`${id}-ajuda`}>
        Dê um título a cada texto e separe os parágrafos com uma linha em branco.
      </p>
      <ol className="editor-text-list">
        {texts.map((text, index) => (
          <Item
            key={text.key}
            id={`${id}-${index}`}
            place={index + 1}
            text={text}
            change={(next) =>
              update(texts.map((item) => (item === text ? next : item)))
            }
            remove={() => update(texts.filter((item) => item !== text))}
          />
        ))}
      </ol>
      <button
        type="button"
        className="button small editor-text-add"
        onClick={() => update([...texts, writable(blank(""))])}
      >
        <Icon name="plus" size={16} />
        Adicionar texto
      </button>
      <input type="hidden" name={name} value={output} />
      {problem && <Problem id={`${id}-problem`} message={problem} />}
    </fieldset>
  );
}

function start(value: unknown) {
  const texts = split(value);

  return texts.length ? texts : [writable(blank(""))];
}
