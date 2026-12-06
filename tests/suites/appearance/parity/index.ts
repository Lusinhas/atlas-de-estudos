import { appendFile } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { catalogCases } from "~/appearance/catalog";
import { controlledTemporal } from "~/appearance/compositor";
import { startCandidate, startRestricted } from "~/appearance/hosting";
import { publishedPolicy } from "~/appearance/hosting/policy";
import { inspectMotion } from "~/appearance/parity/motion";
import { casesFor } from "~/appearance/parity/selection";
import { publicHome } from "~/appearance/parity/selection/regions";
import { catalogReadingStates, states } from "~/appearance/parity/states";
import { count } from "~/appearance/totals";
import { chromiumOptions } from "~/appearance/visual/capture";
import { layoutCases } from "./layout";
import { keys, motionRuns, parseShard, regionRuns } from "./partition";
import { inspectDevice } from "./run";

const phase = Bun.env.ATLAS_PARITY_PHASE ?? "all";
if (!["all", "regions", "motion"].includes(phase)) {
  throw new Error("Fase de comparação desconhecida.");
}

const shard = parseShard(Bun.env.ATLAS_PARITY_PART, Bun.env.ATLAS_PARITY_PARTS);
const inspectRegions = phase !== "motion";
const inspectMovements = phase !== "regions";
const policy = await publishedPolicy();
const scope = policy.accessRequired ? "public-home" : "public-catalog";
const output = resolve(".atlas/parity", crypto.randomUUID());
const publicHost = policy.accessRequired ? undefined : await startCandidate();
const host = publicHost ?? (await startRestricted(policy));

try {
  const catalog =
    inspectRegions && publicHost ? await catalogCases(publicHost.read) : [];
  const pages = !inspectRegions
    ? []
    : publicHost
      ? [...casesFor(), ...catalog]
      : [{ name: "inicio", path: "/", regions: publicHome }];
  const interactive = !inspectRegions
    ? []
    : publicHost
      ? [
          ...states.filter((state) => !state.local),
          ...layoutCases,
          ...catalogReadingStates(catalog),
        ]
      : states.filter((state) => state.restricted);
  const launchOptions = {
    ...chromiumOptions,
    args: controlledTemporal
      ? [
          ...(chromiumOptions.args ?? []),
          "--run-all-compositor-stages-before-draw",
          "--disable-gpu",
        ]
      : chromiumOptions.args,
  };
  const browser = await chromium.launch(launchOptions);

  try {
    const reference = Bun.env.PARITY_LOCAL_REFERENCE;
    if (inspectRegions && reference && !publicHost) {
      console.log(
        "A comparação local da anotação requer um catálogo público equivalente.",
      );
    }

    const plan = inspectRegions
      ? regionRuns(
          [...pages, ...interactive],
          policy.accessRequired,
          Boolean(reference),
          shard,
        )
      : [];
    const runRegions = (run: (typeof plan)[number]) =>
      inspectDevice(browser, host.origin, run.cases, run.device, output, {
        restricted: run.restriction,
        reference: run.source === "local" ? reference : undefined,
      });
    const regular = await Promise.all(
      plan.filter(({ source }) => source === "published").map(runRegions),
    );
    const extra = [];
    for (const run of plan.filter(({ source }) => source === "extra")) {
      extra.push(await runRegions(run));
    }

    const movements = inspectMovements ? motionRuns(policy.accessRequired, shard) : [];
    const motion = await Promise.all(
      movements.map(async ({ device, cases }, index) => {
        const sameBrowser = !controlledTemporal || index === 0;
        const instance = sameBrowser ? browser : await chromium.launch(launchOptions);

        try {
          return await inspectMotion(instance, host.origin, device, cases, output);
        } finally {
          if (!sameBrowser) await instance.close();
        }
      }),
    );

    const local = await Promise.all(
      plan.filter(({ source }) => source === "local").map(runRegions),
    );
    const published = [...regular.flat(), ...extra.flat(), ...motion.flat()];
    const regions = [...published, ...local.flat()];
    const failures = regions.filter((region) => region.issues.length);
    await Bun.write(
      `${output}/report.json`,
      JSON.stringify(
        { phase, shard, scope, local: local.length ? "loopback" : undefined, regions },
        null,
        2,
      ),
    );

    if (shard && (phase === "regions" || phase === "motion")) {
      const whole =
        phase === "regions"
          ? regionRuns(
              [...pages, ...interactive],
              policy.accessRequired,
              Boolean(reference),
            )
          : motionRuns(policy.accessRequired);
      const assigned = phase === "regions" ? plan : movements;
      await Bun.write(
        `${output}/inventory.json`,
        JSON.stringify({
          phase,
          scope,
          shard,
          whole: keys(whole, phase),
          assigned: keys(assigned, phase),
          counts: { published: count(published), local: count(local.flat()) },
        }),
      );
    }

    if (Bun.env.GITHUB_STEP_SUMMARY) {
      await appendFile(
        Bun.env.GITHUB_STEP_SUMMARY,
        [
          `### Comparação publicada · ${phase}${shard ? ` · ${shard.part}/${shard.total}` : ""}`,
          "",
          "| Verificações | Com diferenças observadas |",
          "| ---: | ---: |",
          `| ${regions.length} | ${failures.length} |`,
          "",
        ].join("\n"),
      );
    }

    console.log(
      `${pages.length} páginas, ${interactive.length} estados internos e ${published.length} verificações com produção. Escopo: ${scope}.`,
    );
    if (local.length) {
      console.log(
        `${local.flat().length} verificações adicionais entre origens locais.`,
      );
    }
    console.log(`Relatório em ${output}.`);

    for (const region of failures) {
      console.error(
        `${region.device}/${region.screen}/${region.name}: ${region.issues.join(", ")}`,
      );
    }

    if (!regions.length) {
      throw new Error(
        `A comparação terminou sem regiões. Consulte ${output}/report.json.`,
      );
    }

    if (failures.length) {
      throw new Error(
        `${failures.length} de ${regions.length} verificações divergiram da produção. ` +
          `Consulte ${output}/report.json.`,
      );
    }
  } finally {
    await browser.close();
  }
} finally {
  await host.close();
}
