import { join } from "node:path";
import { type Browser, chromium } from "@playwright/test";
import { publishedPolicy } from "~/appearance/hosting/policy";
import { prepareReplicas, type ReplicaScenario } from "~/appearance/hosting/replicas";
import { compareMotion, observeAction } from "~/appearance/movement";
import { type ExplorationOptions, explore } from "~/appearance/parity/exploration";
import { compareAutoLayout } from "~/appearance/parity/geometry";
import { chromiumOptions } from "~/appearance/visual/capture";
import { disposablePages, publishedHost } from "./hosts";
import { type Environment, environments, type Stage, settings } from "./options";
import { candidateOnly, failures, load, message, type Segment, save } from "./report";

const mode = Bun.env.ATLAS_TRAVERSAL_STAGE;
const policy =
  !mode || mode === "published"
    ? await publishedPolicy().catch(() => undefined)
    : undefined;
const config = await settings(policy?.accessRequired ?? true);
const interruptions = new AbortController();
const stop = () => interruptions.abort();

async function run(browser: Browser, stage: Stage, environment: Environment) {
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
  ]);
  const compare: Pick<
    ExplorationOptions<Awaited<ReturnType<typeof observeAction>>>,
    | "paths"
    | "limits"
    | "output"
    | "onProgress"
    | "compareMotion"
    | "observeAction"
    | "compareLayout"
    | "signal"
  > = {
    paths: stage.paths,
    limits: config.budget,
    output,
    signal: interruptions.signal,
    observeAction,
    compareMotion,
    compareLayout: compareAutoLayout,
    onProgress: async (report) => {
      await save(path, { fingerprint, report });
    },
  };

  try {
    const inherited = config.resume ? await load(path, fingerprint) : undefined;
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
          entry.error = `Falhas em recursos autorizados: ${host.trafficFailures()}.`;
        }
      } finally {
        await host.close();
      }
    } else if (config.before) {
      await disposableRun(browser, stage.id, environment, compare, entry, inherited);
    } else {
      entry.referenceUnavailable =
        "Informe ATLAS_LEGACY_ROOT e ATLAS_LEGACY_REVISION para a referência descartável.";
    }
  } catch (error) {
    entry.error = message(error);
  }
  await save(join(output, "report.json"), entry);
  return entry;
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

  const host = await prepareReplicas(config.before);
  try {
    const start = resume?.pending[0]?.path ?? configuration.paths[0];
    const first = await host.reset(start, scenario);
    entry.referenceUnavailable = first.referenceUnavailable;
    const seed = first.referenceUnavailable
      ? candidateOnly(configuration.paths, first.referenceUnavailable)
      : undefined;
    const initial = await disposablePages(browser, first, environment);
    let firstVisit = true;
    try {
      entry.report = await explore(initial.sessions, {
        ...configuration,
        mode: "disposable",
        referenceOrigin: initial.referenceOrigin,
        candidateOrigin: initial.candidateOrigin,
        resume: resume ?? seed,
        reset: async (path) => {
          if (firstVisit && path === start) {
            firstVisit = false;
            return;
          }

          firstVisit = false;
          return disposablePages(
            browser,
            await host.reset(path, scenario),
            environment,
          );
        },
      });
    } finally {
      await initial.close();
    }
  } finally {
    await host.close();
  }
}

const browser = await chromium.launch(chromiumOptions);
const segments: Segment[] = [];

process.once("SIGTERM", stop);
process.once("SIGINT", stop);

try {
  for (const stage of config.stages) {
    for (const environment of environments) {
      if (interruptions.signal.aborted) {
        break;
      }

      const segment = await run(browser, stage, environment).catch((error) => ({
        stage: stage.id,
        viewport: environment.viewport,
        motion: environment.motion,
        error: message(error),
      }));
      segments.push(segment);
      await save(join(config.output, "report.json"), {
        revision: config.revision,
        builds: config.builds,
        legacyRevision: config.before?.legacyRevision,
        complete:
          !segments.some(failures) &&
          segments.length === config.stages.length * environments.length,
        segments,
      });
      console.log(
        `${stage.id} / ${environment.viewport} / ${environment.motion}: ${failures(segment) ? "pendências" : "comparação concluída"}`,
      );
    }
  }
} finally {
  process.off("SIGTERM", stop);
  process.off("SIGINT", stop);
  await browser.close();
}

if (interruptions.signal.aborted || segments.some(failures)) {
  process.exitCode = 1;
}
