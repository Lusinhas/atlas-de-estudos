import { Icon } from "~/ui/elements";
import { describe } from "./labels";
import { type Part, type Text, writable } from "./model";

interface ItemProps {
  id: string;
  place: number;
  text: Text;
  change: (text: Text) => void;
  remove: () => void;
}

export function Item({ id, place, text, change, remove }: ItemProps) {
  const replace = (part: Part, next?: Part) => {
    const parts = text.parts.flatMap((item) => {
      if (item !== part) {
        return [item];
      }

      return next ? [next] : [];
    });

    change({ ...text, parts });
  };

  return (
    <li className="editor-text">
      <div className="editor-text-head">
        <label htmlFor={`${id}-titulo`}>{`Título do texto ${place}`}</label>
        <button type="button" className="button small quiet" onClick={remove}>
          <Icon name="close" size={16} />
          Remover texto
          <span className="visually-hidden">{` ${place}`}</span>
        </button>
      </div>
      <input
        id={`${id}-titulo`}
        type="text"
        value={text.title}
        placeholder="Por exemplo: Texto I"
        onChange={(event) => change({ ...text, title: event.target.value })}
      />
      {text.parts.map((part, index) => (
        <Segment
          key={part.kind === "text" ? `texto-${index}` : `bloco-${index}`}
          id={`${id}-${index}`}
          place={place}
          part={part}
          replace={(next) => replace(part, next)}
        />
      ))}
      {text.parts.at(-1)?.kind !== "text" && (
        <button
          type="button"
          className="button small editor-text-add"
          onClick={() => change(writable(text))}
        >
          <Icon name="plus" size={16} />
          Adicionar parágrafos
          <span className="visually-hidden">{` ao texto ${place}`}</span>
        </button>
      )}
    </li>
  );
}

interface SegmentProps {
  id: string;
  place: number;
  part: Part;
  replace: (next?: Part) => void;
}

function Segment({ id, place, part, replace }: SegmentProps) {
  if (part.kind === "block") {
    return (
      <p className="editor-text-block">
        <span>{describe(part.block)}</span>
        <button type="button" className="button small quiet" onClick={() => replace()}>
          Remover
          <span className="visually-hidden">{` ${describe(part.block)}`}</span>
        </button>
      </p>
    );
  }

  return (
    <textarea
      id={id}
      rows={4}
      aria-label={`Conteúdo do texto ${place}`}
      value={part.value}
      onChange={(event) => replace({ ...part, value: event.target.value })}
    />
  );
}
