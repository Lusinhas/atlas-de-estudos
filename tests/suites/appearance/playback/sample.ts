import type { CDPSession, Page } from "@playwright/test";
import {
  type MotionTrace,
  times,
  tolerance,
  unavailableTitle,
} from "~/appearance/movement/values";
import type { Camera } from "~/appearance/recording";
import { clocks, documents } from "./clock";

export async function sample(
  page: Page,
  session: CDPSession,
  native: { seek(time: number): Promise<void> },
  camera?: Camera,
): Promise<MotionTrace> {
  const flush = () =>
    camera?.flush() ??
    session.send("Page.captureScreenshot", {
      clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 },
    });
  await flush();

  let previous = 0;
  const start = clocks.get(page) ?? 0;
  const schedule = [...times];
  let unavailable: MotionTrace["unavailable"];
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
    await session.send("Runtime.evaluate", {
      expression: `window.atlasMotion?.seek(${time})`,
      returnByValue: true,
    });
    await Promise.all(
      documents(page)
        .filter((doc) => doc !== page.mainFrame())
        .map((doc) => doc.evaluate((ms) => window.atlasMotion?.seek(ms), time)),
    );
    if (!camera) await flush();

    const measured = await session.send("Runtime.evaluate", {
      expression: `window.atlasMotion?.sample(${time}).then(pulse => ({
        ...pulse,
        ...(${Boolean(unavailable)} ? {} : {
          unavailable: Array.from(document.querySelectorAll("h1,h2")).find(node =>
            node.getClientRects().length && ${unavailableTitle}.test(node.textContent.trim())
          )?.textContent.trim(),
        }),
      }))`,
      awaitPromise: true,
      returnByValue: true,
    });
    const pulse:
      | {
          finished: boolean;
          deadlines: number[];
          unavailable?: string;
        }
      | undefined = measured.result.value;
    if (!pulse || measured.exceptionDetails) {
      throw new Error(`O documento deixou de responder à amostra de ${time} ms.`);
    }

    if (pulse.unavailable) unavailable = { time, message: pulse.unavailable };

    if (pulse.finished) {
      await flush();
      const next = await session.send("Runtime.evaluate", {
        expression: `window.atlasMotion?.refresh(${time})`,
        returnByValue: true,
      });
      pulse.deadlines.push(...(next.result.value ?? []));
    }

    const deadlines = pulse.deadlines;
    for (const frame of documents(page).filter((doc) => doc !== page.mainFrame())) {
      const ends = await frame.evaluate((ms) => window.atlasMotion?.sample(ms), time);
      if (ends?.finished) {
        const next = await frame.evaluate(
          (ms) => window.atlasMotion?.refresh(ms),
          time,
        );
        deadlines.push(...(next ?? []));
      }

      deadlines.push(...(ends?.deadlines ?? []));
    }

    for (const end of deadlines) {
      if (end > time && !schedule.includes(end)) {
        schedule.push(end);
        if (end > times[times.length - 1]) {
          for (const part of [0.25, 0.5, 0.75]) {
            if (end * part > time && !schedule.includes(end * part)) {
              schedule.push(end * part);
            }
          }
        }
      }
    }
    schedule.sort((a, b) => a - b);

    await camera?.frame(time);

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

  const trace = { times: schedule, tracks: frames.flat().filter(changed), unavailable };
  return camera?.attach(trace) ?? trace;
}

export function changed({ property, samples }: MotionTrace["tracks"][number]) {
  return Math.max(...samples) - Math.min(...samples) > tolerance(property);
}
