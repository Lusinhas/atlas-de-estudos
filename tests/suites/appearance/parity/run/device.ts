import type { Browser } from "@playwright/test";
import type { CatalogPage } from "~/appearance/catalog";
import { production } from "~/appearance/hosting";
import { verifyRestriction } from "~/appearance/hosting/policy";
import { openPage } from "~/appearance/parity/session";
import { inspectScreen } from "./page";

type Device = { name: string; viewport: { width: number; height: number } };

export async function inspectDevice(
  browser: Browser,
  candidate: string,
  cases: CatalogPage[],
  device: Device,
  output: string,
  restricted = false,
) {
  const paths = cases.map(({ path }) => path);
  const sessions = await Promise.all(
    [production, candidate].map(async (origin) => ({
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
      const prefix = `${output}/${device.name}-${screen.name}`;
      const regions = await inspectScreen(sessions, screen, prefix);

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
