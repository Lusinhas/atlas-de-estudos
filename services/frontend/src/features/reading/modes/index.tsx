import { useId } from "react";
import { Icon } from "~/ui/elements";
import { follow } from "./follow";
import { useInk } from "./marker";
import { labels, type Mode, modeLink } from "./options";
import { type ModeState, type Step, type StepFacts, step } from "./states";

export { follow } from "./follow";
export { labels, type Mode, modeLink, modesFor } from "./options";
export { lockedNote, type ModeState, type StepFacts } from "./states";

interface Props {
  mode: Mode;
  modes: readonly Mode[];
  change: (next: Mode) => void;
  path: string;
  state: ModeState;
  facts: StepFacts;
  label: string;
}

interface StepProps {
  item: Step;
  index: number;
  current: boolean;
  path: string;
  change: (next: Mode) => void;
}

const glyphs: Partial<Record<Step["state"], string>> = {
  done: "correct",
  locked: "padlock",
};

export function Steps({ mode, modes, change, path, state, facts, label }: Props) {
  const list = useInk(mode);

  return (
    <nav className="st-flow" aria-label={label}>
      <ol ref={list} data-count={modes.length}>
        {modes.map((key, index) => (
          <StepLink
            key={key}
            item={step(key, state, facts)}
            index={index}
            current={key === mode}
            path={path}
            change={change}
          />
        ))}
      </ol>
    </nav>
  );
}

function StepLink({ item, index, current, path, change }: StepProps) {
  const id = useId();
  const { key, note, state, status } = item;

  return (
    <li data-state={state}>
      <a
        data-mode={key}
        href={modeLink(path, key)}
        aria-current={current ? "page" : undefined}
        aria-describedby={note ? id : undefined}
        onClick={(event) => follow(event, () => change(key))}
      >
        <Mark state={state} index={index} />
        <span className="st-flow-text">
          <Title mode={key} />
          <span className="st-flow-status" aria-hidden="true">
            {status}
          </span>
        </span>
        {note && (
          <span id={id} hidden>
            {note}
          </span>
        )}
        {state === "locked" && (
          <span className="st-tip" aria-hidden="true">
            {note}
          </span>
        )}
      </a>
    </li>
  );
}

function Mark({ state, index }: { state: Step["state"]; index: number }) {
  const glyph = glyphs[state];

  return (
    <span className="st-flow-mark" aria-hidden="true">
      {glyph ? <Icon name={glyph} size={16} /> : index + 1}
    </span>
  );
}

function Title({ mode }: { mode: Mode }) {
  const [head, ...tail] = labels[mode].split(" ");

  return (
    <span className="st-flow-label">
      {mode === "exemplos" ? head : labels[mode]}
      {mode === "exemplos" && <span className="st-flow-tail"> {tail.join(" ")}</span>}
    </span>
  );
}
