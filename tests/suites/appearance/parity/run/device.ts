import type { Browser } from "@playwright/test";
import type { CatalogPage } from "~/appearance/catalog";
import { production } from "~/appearance/hosting";
import { verifyRestriction } from "~/appearance/hosting/policy";
import { openPage } from "~/appearance/parity/session";
import type { StateCase } from "~/appearance/parity/states";
import { localOrigin } from "~/platform/hosting/local";
import { inspectScreen } from "./page";

type Device = { name: string; viewport: { width: number; height: number } };

export async function inspectDevice(
  browser: Browser,
  candidate: string,
  cases: (CatalogPage | StateCase)[],
  device: Device,
  output: string,
  { restricted = false, reference = production } = {},
) {
  if (cases.some((entry) => "local" in entry && entry.local)) {
    localOrigin(reference);
    localOrigin(candidate);
  }

  const paths = cases.flatMap((entry) => [
    entry.path,
    ...("destinations" in entry ? (entry.destinations ?? []) : []),
  ]);
  const sessions = await Promise.all(
    [reference, candidate].map(async (origin) => ({
      ...(await openPage(browser, origin, device.viewport, paths)),
      origin,
    })),
  );

  try {
    const results = [];
    if (restricted) {
      const checks = await Promise.allSettled(
        sessions.map(({ origin }) => verifyRestriction(origin)),
      );
      results.push({
        device: device.name,
        screen: "inicio",
        path: "/",
        name: "acesso-anonimo",
        pixels: null,
        issues: checks.flatMap((check, index) =>
          check.status === "rejected"
            ? [`${index === 0 ? "Referência" : "Candidata"}: ${check.reason}`]
            : [],
        ),
      });
    }

    for (const screen of cases) {
      if (
        "only" in screen &&
        screen.only !== undefined &&
        screen.only !== device.name
      ) {
        continue;
      }

      const prefix = `${output}/${device.name}-${screen.name}`;
      const regions = await inspectScreen(sessions, screen, prefix);
      if ("steps" in screen && screen.steps.at(-1)?.method === "hold") {
        await Promise.all(
          sessions.map(async ({ page }) => {
            await page.mouse.move(0, 0);
            await page.mouse.up();
          }),
        );
      }

      for (const region of regions) {
        results.push({
          device: device.name,
          screen: screen.name,
          path: screen.path,
          ...region,
        });
      }
    }

    return results;
  } finally {
    await Promise.all(sessions.map((session) => session.close()));
  }
}
