import type { Page } from "@playwright/test";
import { type MotionTrace, times } from "~/appearance/movement/values";
import type { Camera } from "~/appearance/recording";
import { arm } from "./observer";

type Measurement = MotionTrace | number;
type Receiver = (value?: Measurement, observed?: number) => Promise<void>;
type Sink = { token: string; receive: Receiver };

declare global {
  interface Window {
    atlasDeparture?(
      token: string,
      value?: Measurement,
      observed?: number,
    ): Promise<void>;
    atlasDisarm?: () => void;
  }
}

const sinks = new WeakMap<Page, Sink>();
const installed = new WeakSet<Page>();

export async function departure(page: Page, camera?: Camera) {
  if (!installed.has(page)) {
    await page.exposeBinding(
      "atlasDeparture",
      async ({ frame, page: source }, token, value, observed) => {
        const sink = sinks.get(source);
        if (sink && frame === source.mainFrame() && token === sink.token) {
          await sink.receive(value, observed);
        }
      },
    );
    installed.add(page);
  }

  const token = crypto.randomUUID();
  const start = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<MotionTrace>();
  const measurements: Measurement[] = [];
  let prepared = Promise.withResolvers<void>();
  let origin: number | undefined;
  const pending: Promise<void>[] = [];
  sinks.set(page, {
    token,
    async receive(value, observed) {
      if (camera?.manual && value !== undefined) {
        measurements.push(value);
        prepared.resolve();
        return;
      }

      if (typeof value === "number") {
        if (camera) {
          pending.push(camera.frame(value, observed, origin).catch(() => {}));
        }
      } else if (value) {
        await Promise.race([Promise.all(pending), Bun.sleep(2000)]);
        finish.resolve(camera?.attach(value) ?? value);
      } else {
        origin = performance.now();
        start.resolve();
      }
    },
  });
  await page.evaluate(arm, {
    token,
    times,
    pixels: Boolean(camera),
    manual: camera?.manual ?? false,
  });

  async function record() {
    if (!camera?.manual) return finish.promise;

    await start.promise;
    for (;;) {
      await camera.flush();
      await prepared.promise;
      const value = measurements.shift();
      if (measurements.length === 0) prepared = Promise.withResolvers<void>();
      if (value === undefined) throw new Error("O quadro preparado se perdeu.");
      if (typeof value !== "number") {
        return camera.attach(value);
      }

      await camera.frame(value);
    }
  }

  return {
    started: () => origin !== undefined,
    start: start.promise,
    record,
    close: async () => {
      sinks.delete(page);
      if (origin === undefined && !page.isClosed()) {
        await page.evaluate(() => window.atlasDisarm?.());
      }
    },
  };
}
