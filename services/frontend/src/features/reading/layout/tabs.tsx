import { useEffect, useId, useRef } from "react";
import type { Reading } from "~/features/reading/publication";
import { Icon } from "~/ui/elements";
import { Contents } from "./contents";

export const labels = {
  teoria: "Teoria",
  exemplos: "Exemplos resolvidos",
  exercicios: "Exercícios",
  rapida: "Aula rápida",
};
export type Mode = keyof typeof labels;

export function modeLink(path: string, mode: Mode) {
  return path + (mode === "teoria" ? "" : `?modo=${mode}`);
}

interface Props {
  mode: Mode;
  change: (next: Mode) => void;
  path: string;
  size: number;
  setSize: (size: number) => void;
  data: Reading;
  locked: boolean;
}

export function Tabs(p: Props) {
  const lockDescription = useId();
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const container = rail.current;
    const current = container?.querySelector<HTMLElement>(`[data-mode="${p.mode}"]`);

    if (!container || !current) {
      return;
    }

    const measure = () => {
      const railBox = container.getBoundingClientRect();
      const tab = current.getBoundingClientRect();

      container.style.setProperty("--ink-left", `${tab.left - railBox.left}px`);
      container.style.setProperty("--ink-top", `${tab.top - railBox.top}px`);
      container.style.setProperty("--ink-width", `${tab.width}px`);
      container.style.setProperty("--ink-height", `${tab.height}px`);
    };
    const observation = new ResizeObserver(measure);
    for (const element of [container, ...container.children]) {
      observation.observe(element);
    }

    measure();

    return () => observation.disconnect();
  }, [p.mode]);

  return (
    <nav aria-label="Abas da aula" className="st-tabs st-box">
      <div className="st-modes" ref={rail}>
        {Object.entries(labels).map(([key, text]) => (
          <a
            key={key}
            data-mode={key}
            aria-current={key === p.mode ? "page" : undefined}
            aria-describedby={
              key === "rapida" && p.locked ? lockDescription : undefined
            }
            href={modeLink(p.path, key as Mode)}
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
              p.change(key as Mode);
            }}
          >
            {key === "rapida" && p.locked && <Icon name="lock" size={16} />}
            {text}
          </a>
        ))}
      </div>
      {p.locked && (
        <span id={lockDescription} hidden>
          Disponível após concluir a leitura e passar na verificação.
        </span>
      )}
      {p.mode !== "rapida" && (
        <div className="st-options">
          <Contents data={p.data} mode={p.mode} />
          <div>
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
          </div>
        </div>
      )}
    </nav>
  );
}
