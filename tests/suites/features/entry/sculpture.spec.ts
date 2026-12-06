import { expect, type Locator, test } from "@playwright/test";
import { chromiumOptions } from "~/platform/hosting/local";

type Sample = {
  draws: number;
  sampled: number;
  opaque: number;
  checksum: number;
};

test.use({
  launchOptions: {
    ...chromiumOptions,
    args: [
      ...(chromiumOptions.args ?? []),
      "--use-angle=swiftshader",
      "--enable-unsafe-swiftshader",
    ],
  },
});

test("o modelo gira com WebGL e fica parado com movimento reduzido", async ({
  page,
}) => {
  await page.addInitScript(observeDraws);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);

  const artwork = page.locator(".poster .study-object");
  const surface = artwork.locator("canvas");
  await artwork.scrollIntoViewIfNeeded();
  await expect(artwork).toHaveAttribute("data-ready", "true");
  await expect(surface).toBeInViewport();

  await expect.poll(async () => (await sample(surface)).opaque).toBeGreaterThan(0);
  const start = await sample(surface);
  expect(start.draws).toBeGreaterThan(0);
  expect(await sample(surface, 300)).toEqual(start);

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await expect
    .poll(
      async () => {
        const frame = await sample(surface);
        return (
          frame.draws > start.draws &&
          frame.opaque > 0 &&
          frame.checksum !== start.checksum
        );
      },
      { timeout: 15_000 },
    )
    .toBe(true);

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.evaluate(
    () => new Promise<void>((resolve) => requestAnimationFrame(() => resolve())),
  );
  await expect(surface).toBeInViewport();
  const stopped = await sample(surface);
  expect(await sample(surface, 300)).toEqual(stopped);
});

function observeDraws() {
  const samples = new WeakMap<HTMLCanvasElement, Sample>();
  Reflect.set(window, "atlasSculptureSamples", samples);
  const gl = WebGL2RenderingContext.prototype;
  const draw = gl.drawElementsInstanced;

  gl.drawElementsInstanced = function (this: WebGL2RenderingContext, ...args) {
    draw.apply(this, args);

    const canvas = this.canvas;
    if (!(canvas instanceof HTMLCanvasElement) || !canvas.closest(".poster")) {
      return;
    }

    const frame = samples.get(canvas) ?? {
      draws: 0,
      sampled: 0,
      opaque: 0,
      checksum: 0,
    };
    if (frame.draws === frame.sampled) {
      queueMicrotask(() => capture(this, frame));
    }

    frame.draws += 1;
    samples.set(canvas, frame);
  };

  function capture(context: WebGL2RenderingContext, frame: Sample) {
    const { drawingBufferWidth: width, drawingBufferHeight: height } = context;
    const rgba = new Uint8Array(width * height * 4);
    context.readPixels(0, 0, width, height, context.RGBA, context.UNSIGNED_BYTE, rgba);

    let checksum = 0;
    let opaque = 0;
    for (let offset = 0; offset < rgba.length; offset += 4) {
      if (rgba[offset + 3]) {
        opaque += 1;
      }

      const color =
        rgba[offset] |
        (rgba[offset + 1] << 8) |
        (rgba[offset + 2] << 16) |
        (rgba[offset + 3] << 24);
      checksum = Math.imul(checksum ^ color, 31);
    }

    Object.assign(frame, { opaque, checksum, sampled: frame.draws });
  }
}

function sample(canvas: Locator, delay = 0): Promise<Sample> {
  return canvas.evaluate(async (element: HTMLCanvasElement, wait) => {
    const samples: WeakMap<HTMLCanvasElement, Sample> = Reflect.get(
      window,
      "atlasSculptureSamples",
    );
    if (wait) {
      await new Promise<void>((resolve) => setTimeout(resolve, wait));
    }

    return samples.get(element) ?? { draws: 0, sampled: 0, opaque: 0, checksum: 0 };
  }, delay);
}
