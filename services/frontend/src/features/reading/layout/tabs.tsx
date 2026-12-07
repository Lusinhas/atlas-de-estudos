import { useEffect, useState } from "react";
import { scoped } from "~/features/identity/session/scope";
import { Contents } from "~/features/reading/contents";
import { type Mode, ModeRail } from "~/features/reading/modes";
import type { Reading } from "~/features/reading/publication";

export { labels, type Mode, modeLink, modesFor } from "~/features/reading/modes";

interface Props {
  mode: Mode;
  modes: readonly Mode[];
  change: (next: Mode) => void;
  path: string;
  size: number;
  setSize: (size: number) => void;
  data: Reading;
  locked: boolean;
  strategy: boolean;
}

const sizes = ["compacto", "padrão", "amplo"];
const sizeKey = "atlas.reader.size";

export function Tabs(p: Props) {
  return (
    <nav aria-label="Abas da aula" className="st-tabs">
      <ModeRail
        mode={p.mode}
        modes={p.modes}
        change={p.change}
        path={p.path}
        locked={p.locked}
      />
      {p.mode !== "rapida" && (
        <div className="st-options">
          <Contents data={p.data} mode={p.mode} strategy={p.strategy} />
          <fieldset className="st-sizes" aria-label="Tamanho do texto">
            {sizes.map((name, index) => (
              <button
                type="button"
                key={name}
                aria-label={`Texto ${name}`}
                aria-pressed={p.size === index}
                onClick={() => p.setSize(index)}
              >
                A
              </button>
            ))}
          </fieldset>
        </div>
      )}
    </nav>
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
    setSize(next);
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
