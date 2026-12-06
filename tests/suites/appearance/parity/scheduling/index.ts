import type {
  ExplorationReport,
  Step,
  Visit,
} from "~/appearance/parity/exploration/contract";

type Entry = { key: string; step: Step };

function control(step: Step) {
  return JSON.stringify([step.reference?.key, step.candidate?.key]);
}

function family(step: Step) {
  if (step.operation === "click" && (step.reference ?? step.candidate)?.destination) {
    return "navigate";
  }

  if (["enter", "space", "escape", "key"].includes(step.operation)) {
    return "keyboard";
  }

  return step.operation;
}

export function remaining(menu: Entry[], visit: Visit, report: ExplorationReport) {
  const done = new Set(visit.done);
  const attempted = new Set<string>();
  const modes = new Map<string, number>();
  const reached = new Set(
    report.states.flatMap((state) => Object.values(state.routes)),
  );

  for (const action of report.actions) {
    attempted.add(control(action.step));
    const mode = family(action.step);
    modes.set(mode, (modes.get(mode) ?? 0) + 1);
    for (const route of Object.values(action.routes ?? {})) {
      reached.add(route);
    }
  }

  function priority(step: Step) {
    const destination = (step.reference ?? step.candidate)?.destination;
    if (step.operation === "click" && destination && !reached.has(destination)) {
      return 0;
    }

    if (["click", "select", "fill"].includes(step.operation)) {
      return 1;
    }

    return step.operation === "focus" ? 2 : 3;
  }

  function primary(step: Step) {
    const target = step.reference ?? step.candidate;
    if (target?.tag === "select") {
      return step.operation === "select";
    }

    return ["click", "fill", "back"].includes(step.operation);
  }

  return menu
    .filter((entry) => !done.has(entry.key))
    .map((entry) => {
      const { step } = entry;
      const destination = (step.reference ?? step.candidate)?.destination;
      const newDestination = Boolean(destination && !reached.has(destination));
      const repeated = attempted.has(control(step));

      return {
        entry,
        repeated: Number(repeated),
        secondary: Number(!repeated && !primary(step)),
        alternate: Number(step.operation !== "click" && newDestination),
        usage: modes.get(family(step)) ?? 0,
        priority: priority(step),
      };
    })
    .sort(
      (a, b) =>
        a.repeated - b.repeated ||
        a.secondary - b.secondary ||
        a.alternate - b.alternate ||
        a.usage - b.usage ||
        a.priority - b.priority,
    )
    .map(({ entry }) => entry);
}
