import type { Page } from "@playwright/test";
import { type MotionTrace, times } from "~/appearance/movement/values";

import { arm } from "./observer";

type Sink = {
  token: string;
  start(): void;
  finish(trace: MotionTrace): void;
};

declare global {
  interface Window {
    atlasDeparture?: (token: string, trace?: MotionTrace) => Promise<void>;
    atlasDisarm?: () => void;
  }
}

const sinks = new WeakMap<Page, Sink>();
const installed = new WeakSet<Page>();

export async function departure(page: Page) {
  if (!installed.has(page)) {
    await page.exposeBinding(
      "atlasDeparture",
      ({ frame, page: source }, token, trace) => {
        const sink = sinks.get(source);
        if (sink && frame === source.mainFrame() && token === sink.token) {
          if (trace) {
            sink.finish(trace);
          } else {
            sink.start();
          }
        }
      },
    );
    installed.add(page);
  }

  const token = crypto.randomUUID();
  const start = Promise.withResolvers<void>();
  const finish = Promise.withResolvers<MotionTrace>();
  let started = false;
  sinks.set(page, {
    token,
    start: () => {
      started = true;
      start.resolve();
    },
    finish: finish.resolve,
  });

  await page.evaluate(arm, { token, times });
  return {
    started: () => started,
    start: start.promise,
    finish: finish.promise,
    close: async () => {
      sinks.delete(page);
      if (!page.isClosed()) {
        await page.evaluate(() => window.atlasDisarm?.());
      }
    },
  };
}
