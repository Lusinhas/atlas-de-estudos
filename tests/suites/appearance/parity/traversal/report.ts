import { mkdir, rename } from "node:fs/promises";
import { dirname } from "node:path";
import type { ExplorationReport, Visit } from "~/appearance/parity/exploration";

export interface Segment {
  stage: string;
  viewport: string;
  motion: string;
  withoutEquivalent?: { path: string; status: number };
  error?: string;
  slices?: number;
  continuation?: string;
  report?: ExplorationReport;
}

export async function save(path: string, report: unknown) {
  await mkdir(dirname(path), { recursive: true });
  const draft = `${path}.tmp`;
  await Bun.write(draft, `${JSON.stringify(report, null, 2)}\n`);
  await rename(draft, path);
}

export async function load(path: string, fingerprint: string) {
  const file = Bun.file(path);

  if (!(await file.exists())) {
    return undefined;
  }

  const saved = await file.json();
  if (saved.fingerprint !== fingerprint || !Array.isArray(saved.report?.pending)) {
    throw new Error("O relatório salvo pertence a outra revisão ou configuração.");
  }

  return saved.report as ExplorationReport;
}

export function candidateOnly(paths: string[], reason: string): ExplorationReport {
  const pending: Visit[] = paths.map((path) => ({
    path,
    sides: ["candidate"],
    steps: [],
    done: [],
  }));
  return {
    complete: false,
    states: [],
    actions: [],
    issues: [],
    deferred: [],
    limitations: [reason],
    destinations: [],
    blocked: [],
    pending,
  };
}

export function regression(report?: ExplorationReport) {
  return Boolean(
    report?.issues.length || report?.blocked.length || report?.network?.length,
  );
}

export function failures(segment: Segment) {
  if (segment.error || !segment.report) {
    return true;
  }

  const report = segment.report;
  if (segment.withoutEquivalent) {
    return (
      !report.states.length ||
      !!report.pending.length ||
      !!report.blocked.length ||
      !!report.network?.length ||
      !!report.issues.length ||
      report.actions.some((action) => action.outcome !== "candidate-only")
    );
  }

  return !report.complete || !!report.issues.length;
}

export function outcome(segment: Segment) {
  if (segment.error) {
    return "falha da travessia";
  }

  if (segment.report?.stopped === "divergência") {
    return "regressão confirmada · fila preservada";
  }

  if (segment.withoutEquivalent) {
    return segment.continuation
      ? `sem equivalente no site antigo · ${segment.continuation}`
      : "sem equivalente no site antigo";
  }

  if (segment.continuation) {
    return `pendências · ${segment.continuation}`;
  }

  if (failures(segment)) return "pendências";
  return segment.report?.actions.some((action) => action.outcome === "redesigned")
    ? "parte comparável verificada · seletor de instituições conferido à parte"
    : "comparação concluída";
}

export function coverage(
  segments: Segment[],
  planned: number,
  journeysPassed: boolean,
) {
  const checksPassed =
    journeysPassed && segments.length === planned && !segments.some(failures);
  return {
    checksPassed,
    complete: checksPassed && segments.every((run) => run.report?.complete),
    comparedSegments: segments.filter((run) => run.report && !run.withoutEquivalent)
      .length,
  };
}

export function message(error: unknown) {
  return error instanceof Error
    ? error.message.split("\n")[0].replace(/https?:\/\/\S+/gu, "[origem]")
    : "Falha de travessia.";
}
