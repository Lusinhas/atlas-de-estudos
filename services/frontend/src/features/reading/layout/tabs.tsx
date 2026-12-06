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
}

export function Tabs(p: Props) {
  return (
    <nav aria-label="Abas da aula" className="st-tabs st-box">
      <ModeRail
        mode={p.mode}
        modes={p.modes}
        change={p.change}
        path={p.path}
        locked={p.locked}
      />
      {p.mode !== "rapida" && (
        <div className="st-options">
          <Contents data={p.data} mode={p.mode} />
          <fieldset aria-label="Tamanho do texto">
            {["compacto", "padrão", "amplo"].map((s, i) => (
              <button
                type="button"
                key={s}
                aria-label={`Texto ${s}`}
                aria-pressed={p.size === i}
                onClick={() => p.setSize(i)}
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
