import { digest } from "~/appearance/parity/exploration/state";
import { regression, type Segment } from "~/appearance/parity/traversal/report";
import { frontier } from "./frontier";

type Slice = (milliseconds: number, resume: boolean) => Promise<Segment>;
type Schedule = {
  milliseconds: number;
  deadline: number;
  limit: AbortSignal;
  interrupted: AbortSignal;
  clock?: () => number;
  stopOnRegression?: boolean;
};

function progress({ report }: Segment) {
  if (!report) {
    return "";
  }

  return digest([
    report.states.length,
    report.actions.length,
    report.blocked.length,
    report.pending.map((visit) => digest(visit)).sort(),
  ]);
}

export async function continueSegment(run: Slice, schedule: Schedule) {
  const now = schedule.clock ?? (() => performance.now());
  let segment = await run(schedule.milliseconds, false);
  const checkpoints = [frontier(segment.report)];
  let slices = 1;

  while (!segment.error && segment.report?.pending.length) {
    if (
      schedule.interrupted.aborted ||
      (schedule.stopOnRegression && regression(segment.report))
    ) {
      break;
    }

    const remaining = Math.floor(schedule.deadline - now());
    if (schedule.limit.aborted || remaining < 1) {
      return { ...segment, slices, checkpoints, continuation: "prazo operacional" };
    }

    if (!["tempo", "estados", "interações"].includes(segment.report.stopped ?? "")) {
      break;
    }

    const before = progress(segment);
    const previous = segment.report;
    const next = await run(Math.min(remaining, schedule.milliseconds), true);
    const report = next.report ?? previous;
    report.issues = [...new Set([...previous.issues, ...report.issues])];
    segment = { ...next, report };
    slices++;
    checkpoints.push(frontier(report));

    if (!next.error && report.pending.length && progress(segment) === before) {
      const expired = schedule.limit.aborted || now() >= schedule.deadline;
      const continuation = expired ? "prazo operacional" : "sem avanço no checkpoint";
      return { ...segment, slices, checkpoints, continuation };
    }
  }

  return { ...segment, slices, checkpoints };
}
