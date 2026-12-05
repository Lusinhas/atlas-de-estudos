import { resolve } from "node:path";
import { chromium } from "@playwright/test";
import { catalogCases } from "~/appearance/catalog";
import { startCandidate, startRestricted } from "~/appearance/hosting";
import { publishedPolicy } from "~/appearance/hosting/policy";
import { publicHome } from "~/appearance/parity/selection/regions";
import { catalogReadingStates, states } from "~/appearance/parity/states";
import { chromiumOptions } from "~/appearance/visual/capture";
import { viewports } from "~/appearance/visual/cases";
import { layoutCases } from "./layout";
import { inspectDevice, inspectIntermediate, testCases } from "./run";

const policy = await publishedPolicy();
const scope = policy.accessRequired ? "public-home" : "public-catalog";
const output = resolve(".atlas/parity", crypto.randomUUID());
const publicHost = policy.accessRequired ? undefined : await startCandidate();
const host = publicHost ?? (await startRestricted(policy));

try {
  const catalog = publicHost ? await catalogCases(publicHost.read) : [];
  const pages = publicHost
    ? [...testCases(Bun.env.PARITY_BASE), ...catalog]
    : [{ name: "inicio", path: "/", regions: publicHome }];
  const interactive = publicHost
    ? [...states.filter((state) => !state.local),
        ...layoutCases, ...catalogReadingStates(catalog)]
    : states.filter((state) => state.restricted);
  const browser = await chromium.launch(chromiumOptions);

  try {
    const results = await Promise.all(
      Object.entries(viewports).map(([name, viewport]) =>
        inspectDevice(
          browser,
          host.origin,
          [...pages, ...interactive],
          { name, viewport },
          output,
          { restricted: policy.accessRequired },
        ),
      ),
    );
    if (publicHost) {
      results.push(await inspectIntermediate(browser, host.origin, output));
    }
    const reference = Bun.env.PARITY_LOCAL_REFERENCE;
    if (reference && !publicHost) {
      console.log(
        "A comparação local da anotação requer um catálogo público equivalente.",
      );
    }

    const localCases = states.filter((state) => state.local);
    const local =
      publicHost && reference
        ? await Promise.all(
            Object.entries(viewports).map(([name, viewport]) =>
              inspectDevice(
                browser,
                host.origin,
                localCases,
                { name, viewport },
                output,
                { reference },
              ),
            ),
          )
        : [];
    const regions = [...results.flat(), ...local.flat()];
    const failures = regions.filter((region) => region.issues.length);
    await Bun.write(
      `${output}/report.json`,
      JSON.stringify(
        { scope, local: local.length ? "loopback" : undefined, regions },
        null,
        2,
      ),
    );

    console.log(
      `${pages.length} páginas, ${interactive.length} estados internos e ${results.flat().length} verificações com produção. Escopo: ${scope}.`,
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

    if (failures.length || !regions.length) {
      throw new Error("A comparação com produção não passou.");
    }
  } finally {
    await browser.close();
  }
} finally {
  await host.close();
}
