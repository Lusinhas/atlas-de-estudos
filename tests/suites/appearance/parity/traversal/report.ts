import { mkdir, rename } from "node:fs/promises";
import { dirname } from "node:path";
import type { ExplorationReport, Visit } from "~/appearance/parity/exploration";

export interface Segment {
  stage: string;
  viewport: string;
  motion: string;
  referenceUnavailable?: string;
  error?: string;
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

export function failures(segment: Segment) {
  if (segment.error || segment.referenceUnavailable || !segment.report) {
    return true;
  }

  const report = segment.report;
  return !report.complete || !!report.issues.length;
}

export function message(error: unknown) {
  return error instanceof Error
    ? error.message.split("\n")[0].replace(/https?:\/\/\S+/gu, "[origem]")
    : "Falha de travessia.";
}
