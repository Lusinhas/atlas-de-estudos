import { appendFile } from "node:fs/promises";
import { join } from "node:path";
import { type Browser, chromium } from "@playwright/test";
import { compareFrames } from "~/appearance/footage";
import { publishedPolicy } from "~/appearance/hosting/policy";
import { prepareReplicas, type ReplicaScenario } from "~/appearance/hosting/replicas";
import { compareMotion, observeAction } from "~/appearance/movement";
import { continueSegment } from "~/appearance/parity/continuation";
import { type ExplorationOptions, explore } from "~/appearance/parity/exploration";
import { compareAutoLayout } from "~/appearance/parity/geometry";
import { chromiumOptions } from "~/appearance/visual/capture";
import { disposablePages, publishedHost } from "./hosts";
import { hasJourney, type JourneyResult, runJourneys } from "./journeys";
import { type Environment, type Stage, settings } from "./options";
import {
  candidateOnly,
  coverage,
  load,
  message,
  outcome,
  regression,
  type Segment,
  save,
} from "./report";

const mode = Bun.env.ATLAS_TRAVERSAL_STAGE;
const policy =
  !mode || mode === "published"
    ? await publishedPolicy().catch(() => undefined)
    : undefined;
const fast = Bun.env.ATLAS_TRAVERSAL_FAIL_FAST === "1";
const config = await settings(policy?.accessRequired ?? true);
let replicas: ReturnType<typeof prepareReplicas> | undefined;
const interruptions = new AbortController();
const stop = () => interruptions.abort();
const continuation = config.continueMilliseconds;
const limit = continuation ? AbortSignal.timeout(continuation) : undefined;
const deadline = continuation ? performance.now() + continuation : undefined;
const signal = limit
  ? AbortSignal.any([interruptions.signal, limit])
  : interruptions.signal;

async function run(
  browser: Browser,
  stage: Stage,
  environment: Environment,
  milliseconds: number,
  continuing: boolean,
) {
  const stopOnFinding = new AbortController();
  const entry: Segment = {
    stage: stage.id,
    viewport: environment.viewport,
    motion: environment.motion,
  };
  const output = join(
    config.output,
    stage.id,
    environment.viewport,
    environment.motion,
  );
  const path = join(output, "progress.json");
  const fingerprint = JSON.stringify([
    config.revision,
    config.before?.legacyRevision,
    config.builds,
    policy,
    stage,
    environment,
    "seletor-de-instituicoes-independente-v1",
  ]);
  const compare: Pick<
    ExplorationOptions<Awaited<ReturnType<typeof observeAction>>>,
    | "paths"
    | "limits"
    | "interceptNavigation"
    | "output"
    | "onProgress"
    | "compareMotion"
    | "compareFrames"
    | "observeAction"
    | "compareLayout"
    | "signal"
  > = {
    paths: stage.paths,
    interceptNavigation: true,
    limits: { ...config.budget, milliseconds },
    output,
    signal: AbortSignal.any([signal, stopOnFinding.signal]),
    observeAction: (page, act, navigation) =>
      observeAction(page, act, navigation, true),
    compareMotion,
    compareFrames: (reference, current) =>
      compareFrames(reference, current, config.output),
    compareLayout: compareAutoLayout,
    onProgress: async (report) => {
      if (fast && regression(report)) {
        report.stopped = "divergência";
        stopOnFinding.abort();
      }

      entry.report = report;
      await save(path, { fingerprint, report });
    },
  };

  try {
    const inherited =
      config.resume || continuing ? await load(path, fingerprint) : undefined;
    if (continuing && !inherited) {
      throw new Error("O checkpoint da fatia anterior está indisponível.");
    }
    entry.report = inherited;

    if (stage.id === "published") {
      if (!policy) {
        throw new Error("A política pública da referência está indisponível.");
      }

      const host = await publishedHost(browser, policy, environment, stage);
      try {
        const first = await host.reset();
        let firstVisit = true;
        entry.report = await explore(first.sessions, {
          ...compare,
          referenceOrigin: first.referenceOrigin,
          candidateOrigin: first.candidateOrigin,
          reset: async () => {
            if (firstVisit) {
              firstVisit = false;
              return;
            }

            return host.reset();
          },
          authorize: host.authorize,
          mode: "public",
          resume: inherited,
        });
        if (host.trafficFailures()) {
          const issue = `Falhas em recursos autorizados: ${host.trafficFailures()}.`;
          if (!entry.report.issues.includes(issue)) {
            entry.report.issues.push(issue);
            await compare.onProgress?.(entry.report);
          }
        }
      } finally {
        await host.close();
      }
    } else if (config.before) {
      await disposableRun(browser, stage.id, environment, compare, entry, inherited);
    } else {
      entry.error =
        "Informe ATLAS_LEGACY_ROOT e ATLAS_LEGACY_REVISION para a referência descartável.";
    }
  } catch (error) {
    entry.error = message(error);
  }

  const result = { ...entry, outcome: outcome(entry) };
  await save(join(output, "report.json"), result);
  return result;
}

type Motion = Awaited<ReturnType<typeof observeAction>>;
type Discovered = Omit<
  ExplorationOptions<Motion>,
  "referenceOrigin" | "candidateOrigin" | "mode" | "resume"
>;

async function disposableRun(
  browser: Browser,
  scenario: ReplicaScenario,
  environment: Environment,
  configuration: Discovered,
  entry: Segment,
  resume: ExplorationOptions<Motion>["resume"],
) {
  if (!config.before) {
    throw new Error("Referência descartável indisponível.");
  }

  replicas ??= prepareReplicas(config.before).catch((error: unknown) => {
    replicas = undefined;
    throw error;
  });
  const host = await replicas;
  const start = resume?.pending[0]?.path ?? configuration.paths[0];
  const first = await host.reset(start, scenario);
  entry.withoutEquivalent = first.withoutEquivalent;
  const seed = first.withoutEquivalent
    ? candidateOnly(configuration.paths, "sem equivalente no site antigo")
    : undefined;
  const initial = await disposablePages(browser, first, environment);
  let firstVisit = true;
  try {
    entry.report = await explore(initial.sessions, {
      ...configuration,
      mode: "disposable",
      referenceOrigin: initial.referenceOrigin,
      candidateOrigin: initial.candidateOrigin,
      candidateOnly: Boolean(first.withoutEquivalent),
      resume: resume ?? seed,
      reset: async (path) => {
        if (firstVisit && path === start) {
          firstVisit = false;
          return;
        }

        firstVisit = false;
        return disposablePages(browser, await host.reset(path, scenario), environment);
      },
    });
  } finally {
    await initial.close();
  }
}

async function runSegment(browser: Browser, stage: Stage, environment: Environment) {
  const execute = (milliseconds: number, resume: boolean) => {
    if (resume) {
      console.log(
        `${stage.id} · ${environment.viewport} · ${environment.motion}: retomando a fila.`,
      );
    }

    return run(browser, stage, environment, milliseconds, resume);
  };
  if (deadline === undefined || !limit) {
    return execute(config.budget.milliseconds, false);
  }

  const segment = await continueSegment(execute, {
    milliseconds: config.budget.milliseconds,
    deadline,
    limit,
    interrupted: interruptions.signal,
    stopOnRegression: fast,
  });
  const path = join(config.output, stage.id, environment.viewport, environment.motion);
  const result = { ...segment, outcome: outcome(segment) };
  await save(join(path, "report.json"), result);

  return result;
}

const browser = await chromium.launch(chromiumOptions);
const segments: Segment[] = [];
const journeys: Partial<Record<"student" | "simulation", JourneyResult>> = {};
const requiredJourneys = config.ownsJourneys
  ? config.stages.map(({ id }) => id).filter(hasJourney)
  : [];
const result = () =>
  coverage(
    segments,
    config.stages.length * config.environments.length,
    requiredJourneys.every((id) => journeys[id]?.passed === true),
  );

async function checkpoint() {
  await save(join(config.output, "report.json"), {
    revision: config.revision,
    builds: config.builds,
    legacyRevision: config.before?.legacyRevision,
    ...result(),
    limits: config.budget,
    continueMilliseconds: continuation,
    requiredJourneys,
    journeys,
    segments,
  });
}

process.once("SIGTERM", stop);
process.once("SIGINT", stop);

try {
  stages: for (const stage of config.stages) {
    if (
      hasJourney(stage.id) &&
      requiredJourneys.includes(stage.id) &&
      !interruptions.signal.aborted
    ) {
      const journey = await runJourneys(stage.id, interruptions.signal);
      journeys[stage.id] = journey;
      console.log(
        `${stage.id} / jornadas funcionais: ${journey.passed ? "aprovadas" : "falha"} (${journey.cases.length} casos).`,
      );
      if (fast && !journey.passed) {
        await checkpoint();
        break;
      }
    }

    for (const environment of config.environments) {
      if (interruptions.signal.aborted) {
        break;
      }

      const segment = await runSegment(browser, stage, environment).catch((error) => ({
        stage: stage.id,
        viewport: environment.viewport,
        motion: environment.motion,
        error: message(error),
      }));
      segments.push(segment);
      await checkpoint();
      console.log(
        `${stage.id} / ${environment.viewport} / ${environment.motion}: ${outcome(segment)}`,
      );
      if (
        fast &&
        (segment.error || regression("report" in segment ? segment.report : undefined))
      ) {
        break stages;
      }
    }
  }
} finally {
  process.off("SIGTERM", stop);
  process.off("SIGINT", stop);
  try {
    await (await replicas)?.close();
  } finally {
    await browser.close();
  }
}

if (Bun.env.GITHUB_STEP_SUMMARY) {
  const rows = segments.map(
    ({ stage, viewport, motion, report, withoutEquivalent }) =>
      `| ${stage} | ${viewport} | ${motion} | ${report?.states.length ?? 0} | ` +
      `${report?.actions.length ?? 0} | ${report?.issues.length ?? 0} | ` +
      `${report?.pending.length ?? 0} | ${withoutEquivalent ? "sim" : "—"} |`,
  );
  await appendFile(
    Bun.env.GITHUB_STEP_SUMMARY,
    [
      "### Interações",
      "",
      "| Etapa | Janela | Movimento | Estados | Ações | Registros de diferença | Fila | Sem equivalente |",
      "| --- | --- | --- | ---: | ---: | ---: | ---: | --- |",
      ...rows,
      "",
    ].join("\n"),
  );
}

if (interruptions.signal.aborted || !result().checksPassed) {
  process.exitCode = 1;
}
