import { expect, test } from "bun:test";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { ExplorationReport } from "~/appearance/parity/exploration";
import {
  failures,
  load,
  type Segment,
  save,
} from "~/appearance/parity/traversal/report";
import { continueSegment } from ".";

test("usa o checkpoint da mesma revisão em duas fatias até esgotar a fila", async () => {
  const directory = await mkdtemp(join(tmpdir(), "atlas-continuacao-"));
  const checkpoint = join(directory, "progress.json");
  const first = report();
  const calls: [number, boolean][] = [];

  try {
    const segment = await continueSegment(async (milliseconds, resume) => {
      calls.push([milliseconds, resume]);
      if (!resume) {
        await save(checkpoint, { fingerprint: "mesma-revisao", report: first });
        return result(first);
      }

      const saved = await load(checkpoint, "mesma-revisao");
      expect(saved).toEqual(first);
      const final = { ...first, ...saved, pending: [], complete: true };
      await save(checkpoint, { fingerprint: "mesma-revisao", report: final });

      return result(final);
    }, schedule());

    expect(calls).toEqual([
      [120, false],
      [120, true],
    ]);
    expect(segment.slices).toBe(2);
    expect(segment.checkpoints.map((entry) => entry.pending)).toEqual([1, 0]);
    expect(segment.report?.states).toEqual(first.states);
    expect(segment.report?.pending).toEqual([]);
    expect(failures(segment)).toBe(false);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});

test("no CI uma regressão confirmada devolve o primeiro checkpoint sem aguardar nova fatia", async () => {
  const first = { ...report(), issues: ["cor do título divergente"] };
  const segment = await continueSegment(async () => result(first), {
    ...schedule(),
    stopOnRegression: true,
  });
  expect(segment.slices).toBe(1);
  expect(segment.report?.pending).toHaveLength(1);
  expect(failures(segment)).toBe(true);
});

test("continua após diferenças e conserva os diagnósticos até o fim da fila", async () => {
  const first = { ...report(), issues: ["cor do título divergente"] };
  const final = { ...report(), pending: [], issues: ["controle ausente"] };
  const segment = await continueSegment(
    async (_milliseconds, resume) => result(resume ? final : first),
    schedule(),
  );

  expect(segment.slices).toBe(2);
  expect(segment.report?.pending).toEqual([]);
  expect(segment.report?.issues).toEqual([
    "cor do título divergente",
    "controle ausente",
  ]);
  expect(failures(segment)).toBe(true);
});

test("interrompe a repetição de checkpoint sem progresso e conserva a fila", async () => {
  const first = report();
  const segment = await continueSegment(async () => result(first), schedule());

  expect(segment.slices).toBe(2);
  expect("continuation" in segment && segment.continuation).toBe(
    "sem avanço no checkpoint",
  );
  expect(segment.report?.pending).toHaveLength(1);
  expect(failures(segment)).toBe(true);
});

test("uma fila de mesmo tamanho segue quando o trabalho restante mudou", async () => {
  const first = report();
  const next = structuredClone(first);
  next.pending[0].path = "/caderno";
  const snapshots = [first, next, { ...next, pending: [], complete: true }];
  const segment = await continueSegment(async () => {
    const snapshot = snapshots.shift();
    if (!snapshot) {
      throw new Error("a fila deveria ter sido encerrada");
    }

    return result(snapshot);
  }, schedule());

  expect(segment.slices).toBe(3);
  expect(segment.checkpoints.map(({ pending }) => pending)).toEqual([1, 1, 0]);
  expect(failures(segment)).toBe(false);
});

test("usa só o tempo restante na segunda fatia e deixa pendência no prazo", async () => {
  let now = 0;
  const calls: [number, boolean][] = [];
  const segment = await continueSegment(
    async (milliseconds, resume) => {
      calls.push([milliseconds, resume]);
      now += milliseconds;
      return result(report(resume ? "interrupção" : "tempo"));
    },
    { ...schedule(), deadline: 180, clock: () => now },
  );

  expect(calls).toEqual([
    [120, false],
    [60, true],
  ]);
  expect(segment.slices).toBe(2);
  expect("continuation" in segment && segment.continuation).toBe("prazo operacional");
  expect(segment.report?.pending).toHaveLength(1);
  expect(failures(segment)).toBe(true);
});

test("avança etapas exclusivas da candidata e preserva o checkpoint em falha de retomada", async () => {
  const lone = await continueSegment(
    async (_ms, resume) => ({
      ...result({ ...report(), pending: resume ? [] : report().pending }),
      withoutEquivalent: { path: "/conta", status: 404 },
    }),
    schedule(),
  );
  expect(lone.slices).toBe(2);
  expect(lone.report?.pending).toEqual([]);

  const failed = await continueSegment(
    async (_milliseconds, resume) =>
      resume ? { ...result(), error: "checkpoint indisponível" } : result(report()),
    schedule(),
  );
  expect(failed.slices).toBe(2);
  expect(failed.report).toEqual(report());
  expect(failures(failed)).toBe(true);
});

function schedule() {
  return {
    milliseconds: 120,
    deadline: 500,
    limit: new AbortController().signal,
    interrupted: new AbortController().signal,
    clock: () => 0,
  };
}

function report(stopped = "tempo"): ExplorationReport {
  return {
    complete: false,
    stopped,
    states: [{ id: "inicio", routes: { reference: "/", candidate: "/" }, controls: 2 }],
    pending: [
      { path: "/aulas", sides: ["reference", "candidate"], steps: [], done: [] },
    ],
    actions: [],
    issues: [],
    blocked: [],
    deferred: [],
    limitations: [],
    destinations: ["/"],
  };
}

function result(report?: ExplorationReport): Segment {
  return { stage: "published", viewport: "desktop", motion: "reduce", report };
}
