import { createHash } from "node:crypto";
import type { CDPSession } from "@playwright/test";
import type { MotionTrace } from "~/appearance/movement/values";

export type Exposure = { from: number; to: number };
export type Recording = {
  baseline: Buffer;
  frames: Map<number, Buffer>;
  exposure: Map<number, Exposure>;
};
export const recordings = new WeakMap<MotionTrace, Recording>();

export class Camera {
  private readonly images = new Map<string, Buffer>();
  private readonly frames = new Map<number, Buffer>();
  private readonly exposure = new Map<number, Exposure>();
  private baseline?: Buffer;

  constructor(
    private readonly session: CDPSession,
    readonly manual = false,
  ) {}

  async flush() {
    if (this.manual) {
      await composite(this.session, false);
    } else {
      await this.session.send("Page.captureScreenshot", {
        clip: { x: 0, y: 0, width: 1, height: 1, scale: 1 },
      });
    }
  }

  async start() {
    this.baseline = await this.read();
  }

  async frame(time: number, observed?: number, origin?: number) {
    const start = performance.now();
    const image = await this.read();
    if (observed !== undefined) {
      this.exposure.set(time, {
        from: observed,
        to: performance.now() - Math.min(origin ?? Infinity, start - observed),
      });
    }

    this.baseline ??= image;
    this.frames.set(time, image);
  }

  attach(trace: MotionTrace) {
    if (this.baseline) {
      recordings.set(trace, {
        baseline: this.baseline,
        frames: new Map(this.frames),
        exposure: new Map(this.exposure),
      });
    }

    return trace;
  }

  private async read() {
    const data = this.manual
      ? ((await composite(this.session, true)) ?? (await composite(this.session, true)))
      : (
          await this.session.send("Page.captureScreenshot", {
            format: "png",
            fromSurface: true,
            captureBeyondViewport: false,
            optimizeForSpeed: true,
          })
        ).data;
    if (!data) {
      throw new Error("O compositor não produziu o PNG do quadro.");
    }

    const bytes = Buffer.from(data, "base64");
    const digest = createHash("sha256").update(bytes).digest("hex");
    const existing = this.images.get(digest);
    if (existing) {
      return existing;
    }

    this.images.set(digest, bytes);
    return bytes;
  }
}

async function composite(session: CDPSession, pixels: boolean) {
  const { screenshotData } = await session.send("HeadlessExperimental.beginFrame", {
    screenshot: pixels ? { format: "png", optimizeForSpeed: true } : undefined,
  });
  return screenshotData;
}
