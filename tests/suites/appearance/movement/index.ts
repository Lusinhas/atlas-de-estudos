import type { Page } from "@playwright/test";
import { departure, navigationRequests } from "~/appearance/passage";
import { changed, pause, prepare, sample } from "~/appearance/playback";
import { compositor } from "./compositor";
import type { MotionTrace } from "./values";

export { compareMotion } from "./comparison";
export type { MotionTrace } from "./values";

export async function observeAction(
  page: Page,
  action: () => Promise<unknown>,
  navigation = false,
): Promise<MotionTrace> {
  await prepare(page);
  const session = await page.context().newCDPSession(page);
  const native = compositor(session);

  try {
    await session.send("Animation.enable");
    await session.send("Animation.setPlaybackRate", { playbackRate: 0 });
    await pause(page);
    native.arm();
    if (!/^https?:/.test(page.url())) {
      await action();
      return await sample(page, session, native);
    }

    const gate = await navigationRequests(page, session);
    const exit = await departure(page);
    try {
      if (navigation) {
        await page.clock.resume();
      }

      const input = action();
      await Promise.race([input, gate.pending, exit.start]);
      if (exit.started() || gate.held()) {
        const timeout = AbortSignal.timeout(12_000);
        const outgoing = await Promise.race([
          exit.finish,
          new Promise<never>((_, reject) =>
            timeout.addEventListener(
              "abort",
              () => reject(new Error("O documento de saída não terminou a medição.")),
              { once: true },
            ),
          ),
        ]);
        outgoing.tracks = outgoing.tracks.filter(changed);
        if (!gate.held()) {
          await input;
          return outgoing;
        }

        native.arm();
        await Promise.all([gate.arrive(), input]);
        await pause(page);
        const arrival = await sample(page, session, native);
        return { ...arrival, departure: outgoing };
      }

      if (navigation) {
        await pause(page);
      }

      await input;
      return await sample(page, session, native);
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
