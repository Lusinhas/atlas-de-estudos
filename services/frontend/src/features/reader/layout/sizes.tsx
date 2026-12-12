import { useEffect, useId, useState } from "react";
import { scoped } from "~/features/identity/session/scope";
import { Icon } from "~/ui/elements";
import { swapView } from "~/ui/motion";
import { Tip } from "./tip";

interface Props {
  size: number;
  setSize: (size: number) => void;
}

const sizes = ["compacto", "padrão", "amplo"];
const sizeKey = "atlas.reader.size";

export function Sizes({ size, setSize }: Props) {
  const id = useId();

  return (
    <>
      <button
        type="button"
        className="button small quiet st-tool st-size-trigger"
        popoverTarget={id}
        aria-label="Tamanho do texto"
      >
        <span className="st-size-glyph" aria-hidden="true">
          Aa
        </span>
        <Icon name="down" size={16} />
        <Tip text="Tamanho do texto" />
      </button>
      <div id={id} popover="auto" className="menu st-size-menu">
        <fieldset className="st-sizes" aria-label="Tamanho do texto">
          <legend className="menu-label">Tamanho do texto</legend>
          {sizes.map((name, index) => (
            <button
              type="button"
              key={name}
              className="menu-item"
              data-size={index}
              aria-pressed={size === index}
              onClick={() => setSize(index)}
            >
              <Icon name="check" size={16} />
              <span className="st-size-name">Texto {name}</span>
              <span className="st-size-sample" aria-hidden="true">
                A
              </span>
            </button>
          ))}
        </fieldset>
      </div>
    </>
  );
}

export function useTextSize() {
  const [size, setSize] = useState(1);

  useEffect(() => {
    const value = stored(() => localStorage.getItem(scoped(sizeKey)));

    if (value && ["0", "1", "2"].includes(value)) {
      setSize(Number(value));
    }
  }, []);

  function resize(next: number) {
    const column = document.querySelector<HTMLElement>(".st-stage-body");
    const apply = () => setSize(next);

    if (column && next !== size) {
      swapView(column, apply);
    } else {
      apply();
    }

    stored(() => localStorage.setItem(scoped(sizeKey), String(next)));
  }

  return [size, resize] as const;
}

function stored<T>(access: () => T) {
  try {
    return access();
  } catch {
    return undefined;
  }
}
