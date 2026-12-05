import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { catalogCases } from "~/appearance/catalog";
import { startCandidate } from "~/appearance/hosting";
import { chromiumOptions } from "~/appearance/visual/capture";
import { viewports } from "~/appearance/visual/cases";
import { inspectDevice, testCases } from "./run";

const selected = testCases(Bun.env.PARITY_BASE);
const output = resolve(".atlas/parity", crypto.randomUUID());
const host = await startCandidate();

try {
  const cases = [...selected, ...(await catalogCases(host.read))];
  const browser = await chromium.launch(chromiumOptions);

  try {
    const results = await Promise.all(
      Object.entries(viewports).map(([name, viewport]) =>
        inspectDevice(browser, host.origin, cases, { name, viewport }, output),
      ),
    );
    const regions = results.flat();
    const failures = regions.filter((region) => region.issues.length);
    await Bun.write(`${output}/report.json`, JSON.stringify(regions, null, 2));

    console.log(
      `${cases.length} páginas e ${regions.length} comparações com produção.`,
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
