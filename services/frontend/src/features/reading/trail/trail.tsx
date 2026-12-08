import { type CSSProperties, useId } from "react";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import { Icon } from "~/ui/elements";
import { useInk } from "./ink";
import { type Part, Parts } from "./parts";
import { type Stage, summary } from "./stages";

export interface TrailProps {
  label: string;
  stages: readonly Stage[];
  parts: Partial<Record<Mode, readonly Part[]>>;
  mode: Mode;
  path: string;
  change: (next: Mode) => void;
}

interface ItemProps {
  stage: Stage;
  index: number;
  current: boolean;
  parts: readonly Part[];
  path: string;
  change: (next: Mode) => void;
}

const glyphs: Partial<Record<Stage["state"], string>> = {
  done: "check",
  locked: "padlock",
};

export function Trail({ label, stages, parts, mode, path, change }: TrailProps) {
  const id = useId();
  const list = useInk(mode);

  return (
    <nav className="st-trail" aria-labelledby={id}>
      <header className="st-trail-head">
        <h2 id={id}>{label}</h2>
        <Summary stages={stages} />
      </header>
      <ol ref={list} className="st-trail-stages">
        {stages.map((stage, index) => (
          <Item
            key={stage.key}
            stage={stage}
            index={index}
            current={stage.key === mode}
            parts={parts[stage.key] ?? []}
            path={path}
            change={change}
          />
        ))}
      </ol>
    </nav>
  );
}

function Summary({ stages }: { stages: readonly Stage[] }) {
  const { done, total, value } = summary(stages);

  return (
    <div className="st-trail-summary">
      <Bar value={value} />
      <p className="meta">
        <Fresh text={`${done} de ${total} etapas`} />
        <Fresh text={`${Math.round(value * 100)}%`} />
      </p>
    </div>
  );
}

function Fresh({ text }: { text: string }) {
  return (
    <span>
      <span key={text} className="arrive">
        {text}
      </span>
    </span>
  );
}

function Item({ stage, index, current, parts, path, change }: ItemProps) {
  const id = useId();
  const { key, note, state } = stage;
  const glyph = glyphs[state];

  return (
    <li data-mode={key} data-state={state} data-current={current || undefined}>
      <a
        href={modeLink(path, key)}
        aria-current={current ? "step" : undefined}
        aria-describedby={note ? id : undefined}
        onClick={(event) => follow(event, () => change(key))}
      >
        <span className="st-trail-mark" aria-hidden="true">
          {glyph ? <Icon name={glyph} size={14} /> : index + 1}
        </span>
        <span className="st-trail-text">
          <span className="st-trail-name">{stage.name}</span>
          <span className="st-trail-short" aria-hidden="true">
            {stage.short}
          </span>
          <span className="meta st-trail-status">
            {stage.status.map((item) => (
              <span key={item} className="arrive">
                {item}
              </span>
            ))}
          </span>
        </span>
      </a>
      {note && (
        <span id={id} hidden>
          {note}
        </span>
      )}
      {stage.value !== undefined && <Bar value={stage.value} />}
      <Parts parts={parts} open={current} />
    </li>
  );
}

function Bar({ value }: { value: number }) {
  const fill = { "--value": `${Math.round(value * 100)}%` } as CSSProperties;

  return (
    <span className="progress st-trail-bar" aria-hidden="true">
      <span style={fill} />
    </span>
  );
}
