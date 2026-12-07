import { type ReactNode, useId } from "react";
import { Icon } from "~/ui/elements";
import { follow } from "./follow";
import { useMarker } from "./marker";
import { labels, type Mode, modeLink } from "./options";

export { follow } from "./follow";
export { labels, type Mode, modeLink, modesFor } from "./options";

export interface ModeState {
  complete: boolean;
  approved: boolean;
}

interface Props {
  mode: Mode;
  modes: readonly Mode[];
  change: (next: Mode) => void;
  path: string;
  state: ModeState;
}

interface Option {
  key: Mode;
  label: ReactNode;
  note?: string;
}

const locked = "Disponível após concluir a leitura e passar na verificação.";

export function ModeRail({ mode, modes, change, path, state }: Props) {
  const rail = useMarker(mode);
  const id = useId();
  const options = modes.map((key) => option(key, state));

  return (
    <div className="st-modes-track">
      <div className="st-modes" ref={rail} data-count={modes.length}>
        {options.map(({ key, label, note }) => (
          <a
            key={key}
            data-mode={key}
            data-locked={note === locked || undefined}
            aria-current={key === mode ? "page" : undefined}
            aria-describedby={note ? `${id}-${key}` : undefined}
            href={modeLink(path, key)}
            onClick={(event) => follow(event, () => change(key))}
          >
            {label}
            {note && <Note id={`${id}-${key}`} text={note} />}
          </a>
        ))}
        <div aria-hidden="true" inert className="st-mode-ink">
          <div className="st-mode-paint">
            {options.map(({ key, label }) => (
              <span key={key} data-mode={key}>
                {label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function option(key: Mode, { complete, approved }: ModeState): Option {
  const title = <Title mode={key} />;
  const done = (key === "teoria" && complete) || (key === "exercicios" && approved);

  if (key === "rapida" && !(complete && approved)) {
    const label = (
      <>
        <Icon name="padlock" size={16} />
        {title}
      </>
    );

    return { key, label, note: locked };
  }

  if (!done) {
    return { key, label: title };
  }

  const label = (
    <>
      {title}
      <Icon name="correct" size={16} />
    </>
  );

  return {
    key,
    label,
    note: key === "teoria" ? "Leitura concluída." : "Verificação aprovada.",
  };
}

function Title({ mode }: { mode: Mode }) {
  const [head, ...tail] = labels[mode].split(" ");

  return (
    <span className="st-mode-label">
      {mode === "exemplos" ? head : labels[mode]}
      {mode === "exemplos" && <span className="st-mode-tail"> {tail.join(" ")}</span>}
    </span>
  );
}

function Note({ id, text }: { id: string; text: string }) {
  return (
    <>
      <span id={id} hidden>
        {text}
      </span>
      <span className="st-tip" aria-hidden="true">
        {text}
      </span>
    </>
  );
}
