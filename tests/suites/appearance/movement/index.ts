import type { Page } from "@playwright/test";
import {
  installEffects,
  installObservations,
  installProbe,
  installStyles,
} from "~/appearance/timeline";
import { compositor } from "./compositor";
import { type MotionTrace, times, tolerance } from "./values";

export { compareMotion } from "./comparison";
export type { MotionTrace } from "./values";

const installed = new WeakSet<Page>();
const clocks = new WeakMap<Page, number>();
const installers = [installStyles, installObservations, installEffects, installProbe];

function documents(page: Page) {
  const origin = new URL(page.url()).origin;
  return page
    .frames()
    .filter((frame) => new URL(frame.url() || "about:blank").origin === origin);
}

async function prepare(page: Page) {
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

export async function observeAction(
  page: Page,
  action: () => Promise<unknown>,
): Promise<MotionTrace> {
  await prepare(page);
  const session = await page.context().newCDPSession(page);
  const native = compositor(session);

  try {
    await session.send("Animation.enable");
    await session.send("Animation.setPlaybackRate", { playbackRate: 0 });
    const now = await page.evaluate(() => Date.now());
    const start = Math.max(now, clocks.get(page) ?? 0) + 2000;
    await page.clock.pauseAt(start);
    clocks.set(page, start);
    native.arm();
    await action();
    await session.send("Page.captureScreenshot", {
      clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 },
    });

    let previous = 0;
    let horizon = times.at(-1) ?? 0;
    const schedule = [...times];
    for (const time of schedule) {
      if (time > previous) {
        if (previous >= times[times.length - 1]) {
          await page.clock.fastForward(time - previous);
        } else {
          await page.clock.runFor(time - previous);
        }

        clocks.set(page, start + time);
      }

      await native.seek(time);
      for (const frame of documents(page)) {
        const end = await frame.evaluate((ms) => window.atlasMotion?.sample(ms), time);
        horizon = Math.max(horizon, end ?? 0);
      }

      if (time === times.at(-1) && horizon > time) {
        for (const part of [0.25, 0.5, 0.75, 1]) {
          if (part * horizon > time) {
            schedule.push(part * horizon);
          }
        }
      }

      previous = time;
    }

    const frames = await Promise.all(
      documents(page).map((frame) =>
        frame.evaluate(() => window.atlasMotion?.finish() ?? []),
      ),
    );
    const tracks = frames
      .flat()
      .filter(
        ({ property, samples }) =>
          Math.max(...samples) - Math.min(...samples) > tolerance(property),
      );

    return { times: schedule, tracks };
  } finally {
    await session.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await session.detach();
    await page.clock.resume();
  }
}
