import type { Page } from "@playwright/test";
import { controlsFrames } from "~/appearance/compositor";
import { departure, navigationRequests } from "~/appearance/passage";
import {
  changed,
  continueClock,
  pause,
  prepare,
  readyPaint,
  sample,
} from "~/appearance/playback";
import { Camera } from "~/appearance/recording";
import { compositor } from "./compositor";
import type { MotionTrace } from "./values";

export { compareMotion } from "~/appearance/curves";
export type { MotionTrace } from "./values";

export async function observeAction(
  page: Page,
  action: () => Promise<unknown>,
  navigation = false,
  pixels = false,
): Promise<MotionTrace> {
  await prepare(page);
  const session = await page.context().newCDPSession(page);
  const native = compositor(session);
  const manual = controlsFrames(page);
  const camera = pixels ? new Camera(session, manual) : undefined;

  try {
    await session.send("Animation.enable");
    await session.send("Animation.setPlaybackRate", { playbackRate: 0 });
    await pause(page);
    native.arm();
    if (camera) {
      if (manual) await camera.flush();
      await readyPaint(page, manual ? () => camera.flush() : undefined);
      await camera.start();
    }

    if (!/^https?:/.test(page.url())) {
      await action();
      if (camera) {
        await readyPaint(page, manual ? () => camera.flush() : undefined);
      }

      return await sample(page, session, native, camera);
    }

    const gate = await navigationRequests(page, session);
    const exit = await departure(page, camera);
    try {
      if (navigation && !manual) {
        await page.clock.resume();
      }

      const source = page.url();
      const input = action();
      const withoutNavigation = navigation ? input.then(() => Bun.sleep(2000)) : input;
      await Promise.race([withoutNavigation, gate.pending, exit.start]);
      if (!exit.started() && !gate.held()) {
        await input;
        if (navigation) {
          await pause(page);
        }

        return await sample(page, session, native, camera);
      }

      const deadline = new Promise<never>((_, reject) => {
        const error = new Error("O documento de saída não terminou a medição.");
        setTimeout(reject, 25_000, error).unref();
      });
      const outgoing = await Promise.race([exit.record(), deadline]);
      outgoing.tracks = outgoing.tracks.filter(changed);
      if (!gate.held()) {
        await input;
        if (!manual || source === page.url()) return outgoing;
      }

      native.arm();
      await Promise.all([gate.held() ? gate.arrive() : undefined, input]);
      await (manual && gate.readsInPlace() ? continueClock(page) : pause(page));
      const incoming = pixels ? new Camera(session, manual) : undefined;
      if (incoming) {
        if (manual) await incoming.flush();
        await readyPaint(page, manual ? () => incoming.flush() : undefined);
        if (manual) await incoming.start();
      }

      const arrival = await sample(page, session, native, incoming);
      arrival.departure = outgoing;
      return arrival;
    } finally {
      await gate.close();
      await exit.close();
    }
  } finally {
    await session.send("Animation.setPlaybackRate", { playbackRate: 1 });
    await session.detach();
    await page.clock.resume();
  }
}
