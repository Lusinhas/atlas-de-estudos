import { useContext } from "react";
import { NumberContext } from "~/features/reading/boxes";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import { Icon } from "~/ui/elements";
import type { ReadState } from "./spy";
import type { Entry } from "./theory";

export interface Flow {
  mode: Mode;
  modes: readonly Mode[];
  path: string;
  complete: boolean;
  approved: boolean;
  missing: boolean;
  examples: number;
  change: (next: Mode, anchor?: string) => void;
}

interface ItemsProps {
  links: Entry[];
  state: ReadState;
  minutes: ReadonlyMap<string, number>;
}

interface Part {
  mode: Mode;
  label: string;
  detail: string;
  icon: string;
  anchor?: string;
}

export function Items({ links, state, minutes }: ItemsProps) {
  const numbers = useContext(NumberContext);

  return (
    <ol className="st-outline-list">
      {links.map(({ id, title, depth }) => {
        const status = phase(id, state);
        const time = minutes.get(id);
        const name = [title, time && `${time} min`, status === "read" && "lida"];

        return (
          <li key={id} data-depth={depth} data-status={status}>
            <a
              href={`#${id}`}
              data-invert=""
              aria-current={status === "current" ? "location" : undefined}
              aria-label={name.filter(Boolean).join(", ")}
            >
              <span className="st-outline-mark" aria-hidden="true">
                {status === "read" && <Icon name="correct" size={16} />}
              </span>
              <span className="st-outline-number" aria-hidden="true">
                {numbers.get(id)}
              </span>
              <span className="st-outline-title">{title}</span>
              {time && <span className="st-outline-time">{time} min</span>}
            </a>
          </li>
        );
      })}
    </ol>
  );
}

export function Ahead({ flow }: { flow: Flow }) {
  const parts = flow.modes
    .slice(flow.modes.indexOf(flow.mode) + 1)
    .map((key) => part(key, flow));

  if (!parts.length) {
    return null;
  }

  return (
    <div className="st-outline-next">
      <p className="st-outline-label">A seguir</p>
      <ul>
        {parts.map(({ mode, label, detail, icon, anchor }) => (
          <li key={mode}>
            <a
              href={modeLink(flow.path, mode) + (anchor ? `#${anchor}` : "")}
              onClick={(event) => follow(event, () => flow.change(mode, anchor))}
              data-invert=""
            >
              <Icon name={icon} size={16} />
              <span className="st-outline-title">{label}</span>
              <span className="st-outline-time">{detail}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

function phase(id: string, { current, read }: ReadState) {
  if (current === id) {
    return "current";
  }

  return read.has(id) ? "read" : "open";
}

function part(mode: Mode, flow: Flow): Part {
  if (mode === "exemplos") {
    return {
      mode,
      label: "Exemplos resolvidos",
      detail: examples(flow),
      icon: "lesson",
    };
  }

  if (mode === "exercicios") {
    return flow.missing
      ? { mode, label: "Exercícios", detail: "Prática", icon: "edit" }
      : {
          mode,
          label: "Verificação",
          detail: "3 questões",
          icon: "exam",
          anchor: "verificacao",
        };
  }

  const open = flow.complete && flow.approved;

  return {
    mode,
    label: "Aula rápida",
    detail: open ? "Liberada" : "Bloqueada",
    icon: open ? "lesson" : "padlock",
  };
}

function examples({ examples: count }: Flow) {
  if (count <= 0) {
    return "Passo a passo";
  }

  return count === 1 ? "1 exemplo" : `${count} exemplos`;
}
