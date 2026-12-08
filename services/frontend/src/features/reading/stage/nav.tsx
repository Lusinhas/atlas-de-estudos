import { type Target, targetLabel } from "~/features/reading/completion";
import { follow, type Mode, modeLink } from "~/features/reading/modes";
import type { Stage } from "~/features/reading/trail";
import { Icon } from "~/ui/elements";

type Change = (next: Mode, anchor?: string) => void;

interface Props {
  stages: readonly Stage[];
  mode: Mode;
  path: string;
  next: Target;
  primary: boolean;
  change: Change;
}

interface NextProps {
  next: Target;
  primary: boolean;
  change: Change;
}

export function StageNav({ stages, mode, path, next, primary, change }: Props) {
  const index = stages.findIndex((stage) => stage.key === mode);
  const before = stages[index - 1];

  return (
    <>
      {before ? (
        <a
          className="button st-stage-back"
          href={modeLink(path, before.key)}
          onClick={(event) => follow(event, () => change(before.key))}
        >
          <Icon name="back" size={16} />
          <span>Anterior</span>
        </a>
      ) : (
        <button type="button" className="button st-stage-back" disabled>
          <Icon name="back" size={16} />
          <span>Anterior</span>
        </button>
      )}
      <span className="st-stage-dots" aria-hidden="true">
        {stages.map((stage) => (
          <i key={stage.key} data-current={stage.key === mode || undefined} />
        ))}
      </span>
      <Next next={next} primary={primary} change={change} />
    </>
  );
}

function Next({ next, primary, change }: NextProps) {
  const target = next.mode;

  return (
    <a
      className={primary ? "button primary st-stage-next" : "button st-stage-next"}
      href={next.href}
      aria-label={targetLabel(next)}
      data-kind={target ? "stage" : "lesson"}
      onClick={(event) => target && follow(event, () => change(target, next.anchor))}
    >
      <span className="st-stage-next-label">
        {next.lead}
        {next.name && <span className="st-stage-next-name">: {next.name}</span>}
      </span>
      <Icon name="arrow" size={16} />
    </a>
  );
}
