import { partition } from "~/features/study/reader/content/chapters";
import type { Reading } from "~/features/study/reader/publication";
import { Icon } from "~/ui/elements";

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
  summary: boolean;
  showSummary: () => void;
  locked: boolean;
}

export function Tabs(p: Props) {
  return (
    <nav aria-label="Abas da aula" className="st-tabs st-box">
      <div>
        {Object.entries(labels).map(([key, text]) => (
          <a
            key={key}
            aria-current={key === p.mode ? "page" : undefined}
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
            {key === "rapida" && p.locked && (
              <span aria-hidden="true">
                <Icon name="lock" size={12} /> 
              </span>
            )}
            {text}
          </a>
        ))}
      </div>
      {p.mode !== "rapida" && (
        <div className="st-options">
          <button type="button" aria-expanded={p.summary} onClick={p.showSummary}>
            <Icon name="exam" size={14} />  Sumário
          </button>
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

export function Contents({ data, mode }: { data: Reading; mode: Mode }) {
  const parts = partition(data.lesson.content ?? []);
  const chapters =
    mode === "exemplos"
      ? parts.examples
      : mode === "exercicios"
        ? parts.exercises
        : parts.theory;
  return (
    <section className="st-box st-summary">
      <h2>Sumário da aula</h2>
      {mode === "exercicios" && <a href="#verificacao">Verificação da aula</a>}
      {mode === "exemplos" && data.study.examples?.length ? (
        <a href="#exemplo">Exemplo adaptado de vestibular</a>
      ) : null}
      {chapters.map((c) => (
        <a key={c.id} href={`#${c.id}`}>
          {c.title}
        </a>
      ))}
    </section>
  );
}
