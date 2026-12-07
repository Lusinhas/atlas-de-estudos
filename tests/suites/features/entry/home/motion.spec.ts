import { expect, type Locator, type Page, test } from "@playwright/test";

const hero = ".welcome-stage canvas";

test("a abertura entra numa duração de página sem deslocar o conteúdo", async ({
  page,
}) => {
  await page.goto("/");
  const stage = page.locator(".welcome-stage");
  const before = await stage.boundingBox();

  expect(await entrance(page)).toEqual([0.28, 0.28, 0.28, 0.28]);
  await expect(stage.locator("canvas")).toHaveAttribute("data-ready", "");
  expect(await stage.boundingBox()).toEqual(before);
  expect(await layoutShift(page)).toBeLessThan(0.01);
});

test("o renderizador só é baixado quando uma cena entra na tela", async ({ page }) => {
  const modules: Promise<boolean>[] = [];
  page.on("response", (response) => {
    if (new URL(response.url()).pathname.startsWith("/modules/")) {
      modules.push(response.text().then((code) => code.includes("gl_FragColor")));
    }
  });
  await page.setViewportSize({
    width: page.viewportSize()?.width ?? 1440,
    height: 160,
  });
  await page.goto("/");
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 2000)));
  expect(await Promise.all(modules)).not.toContain(true);

  const band = page.locator(".band canvas").first();
  await band.scrollIntoViewIfNeeded();
  await expect(band).toHaveAttribute("data-ready", "");
  expect(await Promise.all(modules)).toContain(true);
  await expect(page.locator(hero)).not.toHaveAttribute("data-ready", "");
});

test("com movimento reduzido, a abertura, a faixa corrida e as cenas ficam paradas", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  expect(await entrance(page)).toEqual([0, 0, 0, 0]);
  await expect(page.locator(".marquee-track")).toHaveCSS("animation-name", "none");
  await expect(page.locator(hero)).toHaveAttribute("data-ready", "");
  expect(await moving(page.locator(hero))).toBe(false);
});

test("sem WebGL, as caixas das cenas mantêm o tamanho e ficam vazias", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.addInitScript(() => {
    for (const surface of [HTMLCanvasElement.prototype, OffscreenCanvas.prototype]) {
      const create = surface.getContext;

      Object.defineProperty(surface, "getContext", {
        value(this: typeof surface, kind: string, options?: unknown) {
          if (kind.includes("webgl")) {
            return null;
          }

          return Reflect.apply(create, this, [kind, options]);
        },
      });
    }
  });
  const renderer = page.waitForResponse(
    async (response) =>
      new URL(response.url()).pathname.startsWith("/modules/") &&
      (await response.text()).includes("gl_FragColor"),
  );
  await page.goto("/");
  const scenes = page.locator(".scene");
  const sizes = await scenes.evaluateAll(measure);

  await renderer;
  await page.evaluate(() => new Promise((resolve) => setTimeout(resolve, 1000)));
  expect(await scenes.evaluateAll(measure)).toEqual(sizes);
  expect(sizes[0][0] / sizes[0][1]).toBeCloseTo(560 / 440, 1);
  await expect(page.locator(".scene canvas[data-ready]")).toHaveCount(0);
  await expect(page.locator(hero)).toHaveCSS("opacity", "0");
  expect(errors).toEqual([]);
});

test("cada metade da faixa corrida cobre as telas largas", async ({
  page,
  hasTouch,
}) => {
  test.skip(hasTouch, "As larguras de computador ficam com o projeto de computador.");
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));

  for (const width of [1440, 1920, 2560]) {
    await page.setViewportSize({ width, height: 900 });
    const runs = await page.locator(".marquee-run").evaluateAll(measure);

    expect(runs).toHaveLength(2);
    for (const [run] of runs) {
      expect(run, `${width}px`).toBeGreaterThanOrEqual(width);
    }
  }
});

test("o botão pausa a faixa corrida e as cenas e lembra a escolha", async ({
  page,
}) => {
  await page.goto("/");
  const track = page.locator(".marquee-track");
  const strip = page.locator(".marquee");
  const canvas = page.locator(hero);
  await expect(canvas).toHaveAttribute("data-ready", "");
  expect(await moving(strip)).toBe(true);
  expect(await moving(canvas)).toBe(true);

  await page.getByRole("button", { name: "Pausar animações" }).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await expect(track).toHaveCSS("animation-play-state", "paused");
  expect(await moving(strip)).toBe(false);
  expect(await moving(canvas)).toBe(false);

  await page.reload();
  const resume = page.getByRole("button", { name: "Retomar animações" });
  await expect(resume).toBeVisible();
  await expect(canvas).toHaveAttribute("data-ready", "");
  expect(await moving(strip)).toBe(false);
  expect(await moving(canvas)).toBe(false);

  await resume.press("Space");
  await expect(page.getByRole("button", { name: "Pausar animações" })).toBeVisible();
  await expect(track).toHaveCSS("animation-play-state", "running");
  expect(await moving(strip)).toBe(true);
  expect(await moving(canvas)).toBe(true);
});

function entrance(page: Page) {
  return page.locator(".welcome-stage, .welcome-copy > *").evaluateAll((nodes) =>
    nodes.map((node) => {
      const style = getComputedStyle(node);
      const end = Number.parseFloat(style.animationDuration);
      const delay = Number.parseFloat(style.animationDelay);

      return style.animationName === "none" ? 0 : Math.round((end + delay) * 100) / 100;
    }),
  );
}

function measure(nodes: Element[]) {
  return nodes.map((node) => {
    const { width, height } = node.getBoundingClientRect();

    return [width, height];
  });
}

async function moving(piece: Locator) {
  await piece.evaluate((node) =>
    Promise.all(
      node
        .getAnimations()
        .filter((motion) => motion.effect?.getComputedTiming().endTime !== Infinity)
        .map((motion) => motion.finished),
    ).catch(() => undefined),
  );
  const first = await piece.screenshot({ animations: "allow" });
  await piece.page().waitForTimeout(500);

  return !first.equals(await piece.screenshot({ animations: "allow" }));
}

function layoutShift(page: Page) {
  return page.evaluate(
    () =>
      new Promise<number>((resolve) => {
        let total = 0;
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries()) {
            total += (entry as PerformanceEntry & { value: number }).value;
          }
        }).observe({ type: "layout-shift", buffered: true });
        setTimeout(() => resolve(total), 300);
      }),
  );
}
