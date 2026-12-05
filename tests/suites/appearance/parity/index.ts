import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { catalogCases } from "~/appearance/catalog";
import { startCandidate, startRestricted } from "~/appearance/hosting";
import { publishedPolicy } from "~/appearance/hosting/policy";
import { publicHome } from "~/appearance/parity/selection/regions";
import { chromiumOptions } from "~/appearance/visual/capture";
import { viewports } from "~/appearance/visual/cases";
import { inspectDevice, testCases } from "./run";

const policy = await publishedPolicy();
const scope = policy.accessRequired ? "public-home" : "public-catalog";
const output = resolve(".atlas/parity", crypto.randomUUID());
const publicHost = policy.accessRequired ? undefined : await startCandidate();
const host = publicHost ?? (await startRestricted(policy));

try {
  const cases = publicHost
    ? [...testCases(Bun.env.PARITY_BASE), ...(await catalogCases(publicHost.read))]
    : [{ name: "inicio", path: "/", regions: publicHome }];
  const browser = await chromium.launch(chromiumOptions);

  try {
    const results = await Promise.all(
      Object.entries(viewports).map(([name, viewport]) =>
        inspectDevice(
          browser,
          host.origin,
          cases,
          { name, viewport },
          output,
          policy.accessRequired,
        ),
      ),
    );
    const regions = results.flat();
    const failures = regions.filter((region) => region.issues.length);
    await Bun.write(
      `${output}/report.json`,
      JSON.stringify({ scope, regions }, null, 2),
    );

    console.log(
      `${cases.length} páginas e ${regions.length} verificações com produção. Escopo: ${scope}.`,
    );
    console.log(`Relatório em ${output}.`);

    for (const region of failures) {
      console.error(
        `${region.device}/${region.screen}/${region.name}: ${region.issues.join(", ")}`,
      );
    }

    if (failures.length || !regions.length) {
      throw new Error("A comparação com produção não passou.");
    }
  } finally {
    await browser.close();
  }
} finally {
  await host.close();
}
