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

export async function readyPaint(page: Page, advance?: () => Promise<void>) {
  const loaded = Promise.all(
    documents(page).map((frame) =>
      frame.evaluate(async () => {
        await document.fonts.ready;
        const visible = [...document.images].filter((image) => {
          const box = image.getBoundingClientRect();
          return (
            Boolean(image.currentSrc || image.getAttribute("src")) &&
            box.width > 0 &&
            box.height > 0 &&
            box.right > 0 &&
            box.bottom > 0 &&
            box.left < innerWidth &&
            box.top < innerHeight
          );
        });

        await Promise.allSettled(visible.map((image) => image.decode()));
      }),
    ),
  ).then(() => true);
  const deadline = new Promise<never>((_, reject) => {
    const error = new Error("Os recursos visíveis não ficaram prontos para captura.");
    setTimeout(reject, 20_000, error).unref();
  });
  if (!advance) {
    await Promise.race([loaded, deadline]);
    return;
  }

  while (!(await Promise.race([loaded, deadline, Bun.sleep(32).then(() => false)]))) {
    await Promise.race([advance(), deadline]);
  }
}

export async function continueClock(page: Page) {
  clocks.set(page, await page.evaluate(() => Date.now()));
}

export async function pause(page: Page) {
  const now = await page.evaluate(() => Date.now());
  const start = Math.max(now, clocks.get(page) ?? 0) + 2000;
  try {
    await page.clock.pauseAt(start);
  } catch (error) {
    if (
      !(
        error instanceof Error &&
        error.message.includes("Cannot fast-forward to the past")
      )
    ) {
      throw error;
    }

    const rendered = await page.evaluate(() => new Date().toISOString());
    const synchronized = Math.max(start, Date.parse(rendered));
    await page.clock.setSystemTime(synchronized);
    await page.clock.pauseAt(synchronized + 100);
    clocks.set(page, synchronized + 100);
    return;
  }

  clocks.set(page, start);
}
