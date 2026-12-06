import type { ExplorationReport } from "~/appearance/parity/exploration";

export function frontier(report?: ExplorationReport) {
  const pending = report?.pending ?? [];
  let scheduled = 0;
  let unplanned = 0;
  for (const visit of pending) {
    if (visit.returnTo) {
      scheduled++;
    } else if (visit.remaining !== undefined) {
      scheduled += visit.remaining;
    } else {
      unplanned++;
    }
  }

  return {
    states: report?.states.length ?? 0,
    actions: report?.actions.length ?? 0,
    blocked: report?.blocked.length ?? 0,
    issues: report?.issues.length ?? 0,
    pending: pending.length,
    scheduled,
    unplanned,
  };
}
