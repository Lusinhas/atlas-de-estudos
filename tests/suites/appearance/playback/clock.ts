import type { Page } from "@playwright/test";
import { installDependencies, installStyles } from "~/appearance/paint";
import {
  installEffects,
  installObservations,
  installProbe,
} from "~/appearance/timeline";

const installed = new WeakSet<Page>();
export const clocks = new WeakMap<Page, number>();
const installers = [
  installDependencies,
  installStyles,
  installObservations,
  installEffects,
  installProbe,
];

export function documents(page: Page) {
  const origin = new URL(page.url()).origin;
  return page
    .frames()
    .filter((frame) => new URL(frame.url() || "about:blank").origin === origin);
}

export async function prepare(page: Page) {
  if (!installed.has(page)) {
    await page.clock.install();
    for (const install of installers) {
      await page.addInitScript(install);
    }

    installed.add(page);
  }

  await Promise.all(
    documents(page).map(async (frame) => {
      for (const install of installers) {
        await frame.evaluate(install);
      }

      await frame.evaluate(() => window.atlasMotion?.reset());
    }),
  );
}

export async function pause(page: Page) {
  const now = await page.evaluate(() => Date.now());
  const start = Math.max(now, clocks.get(page) ?? 0) + 2000;
  await page.clock.pauseAt(start);
  clocks.set(page, start);
}
