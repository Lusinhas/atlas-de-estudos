import type { CDPSession, Page } from "@playwright/test";
import { type MotionTrace, times, tolerance } from "~/appearance/movement/values";
import { clocks, documents } from "./clock";

export async function sample(
  page: Page,
  session: CDPSession,
  native: { seek(time: number): Promise<void> },
): Promise<MotionTrace> {
  await session.send("Page.captureScreenshot", {
    clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 },
  });

  let previous = 0;
  const start = clocks.get(page) ?? 0;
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
    const { result } = await session.send("Runtime.evaluate", {
      expression: `window.atlasMotion?.sample(${time})`,
      returnByValue: true,
    });
    horizon = Math.max(horizon, Number(result.value) || 0);
    for (const frame of documents(page).filter((doc) => doc !== page.mainFrame())) {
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
    documents(page)
      .filter((doc) => doc !== page.mainFrame())
      .map((frame) => frame.evaluate(() => window.atlasMotion?.finish() ?? [])),
  );
  const { result } = await session.send("Runtime.evaluate", {
    expression: "window.atlasMotion?.finish() ?? []",
    returnByValue: true,
  });
  frames.push(result.value);

  return { times: schedule, tracks: frames.flat().filter(changed) };
}

export function changed({ property, samples }: MotionTrace["tracks"][number]) {
  return Math.max(...samples) - Math.min(...samples) > tolerance(property);
}
