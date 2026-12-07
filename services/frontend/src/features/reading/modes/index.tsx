import { useId } from "react";
import { Icon } from "~/ui/elements";
import { useMarker } from "./marker";
import { labels, type Mode, modeLink } from "./options";

export { labels, type Mode, modeLink, modesFor } from "./options";

interface Props {
  mode: Mode;
  modes: readonly Mode[];
  change: (next: Mode) => void;
  path: string;
  locked: boolean;
}

export function ModeRail({ mode, modes, change, path, locked }: Props) {
  const rail = useMarker(mode);
  const description = useId();
  const options = modes.map((key) => ({
    key,
    label: (
      <>
        {key === "rapida" && locked && <Icon name="padlock" size={16} />}
        {labels[key]}
      </>
    ),
  }));

  return (
    <>
      <div className="st-modes" ref={rail} data-count={modes.length}>
        {options.map(({ key, label }) => (
          <a
            key={key}
            data-mode={key}
            aria-current={key === mode ? "page" : undefined}
            aria-describedby={key === "rapida" && locked ? description : undefined}
            href={modeLink(path, key)}
            onClick={(event) => {
              if (
                event.button !== 0 ||
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey
              ) {
                return;
              }

              event.preventDefault();
              change(key);
            }}
          >
            {label}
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
      {locked && (
        <span id={description} hidden>
          Disponível após concluir a leitura e passar na verificação.
        </span>
      )}
    </>
  );
}
