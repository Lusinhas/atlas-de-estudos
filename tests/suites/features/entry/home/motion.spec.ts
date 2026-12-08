import { expect, type Page, test } from "@playwright/test";

const hero = ".welcome-stage canvas";

test("a abertura entra numa duração de página sem deslocar o conteúdo", async ({
  page,
}) => {
  await page.goto("/");
  const stage = page.locator(".welcome-stage");
  const before = await stage.boundingBox();

  expect(await entrance(page)).toEqual([0.22, 0.22, 0.22, 0.22]);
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
  await page.goto("/caderno");
  await page.waitForLoadState("networkidle");
  await expect(page.locator(".scene")).toHaveCount(0);
  expect(await Promise.all(modules)).not.toContain(true);

  await page.goto("/");
  const stage = page.locator(".welcome-stage canvas");
  await expect(stage).toHaveAttribute("data-ready", "");
  expect(await Promise.all(modules)).toContain(true);
});

test("com movimento reduzido, a abertura e as cenas ficam paradas", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");

  expect(await entrance(page)).toEqual([0, 0, 0, 0]);
  await expect(page.locator(hero)).toHaveAttribute("data-ready", "");
  await expect(page.locator(hero)).not.toHaveAttribute("data-moving");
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
  await expect(page.locator(hero)).toHaveAttribute("data-failed", "");
  expect(await scenes.evaluateAll(measure)).toEqual(sizes);
  await expect(page.locator(".scene canvas[data-ready]")).toHaveCount(0);
  await expect(page.locator(hero)).toHaveCSS("opacity", "0");
  expect(errors).toEqual([]);
});

test("o botão pausa as cenas e lembra a escolha", async ({ page, hasTouch }) => {
  await page.goto("/");
  const canvas = page.locator(hero);
  await expect(canvas).toHaveAttribute("data-ready", "");
  await expect(canvas).toHaveAttribute("data-moving", "");

  await (await toggle(page, "Pausar animações")).press("Enter");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "paused");
  await expect(canvas).not.toHaveAttribute("data-moving");

  await page.reload();
  const resume = await toggle(page, "Retomar animações");
  await expect(resume).toBeVisible();
  await expect(canvas).toHaveAttribute("data-ready", "");
  await expect(canvas).not.toHaveAttribute("data-moving");

  await resume.press(hasTouch ? "Enter" : "Space");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "running");
  await expect(await toggle(page, "Pausar animações")).toBeVisible();
  await expect(canvas).toHaveAttribute("data-moving", "");
});

async function toggle(page: Page, name: string) {
  const sheet = page.locator("#aparencia-menu");

  if (!(await sheet.evaluate((node) => node.matches(":popover-open")))) {
    await page.getByRole("button", { name: "Aparência", exact: true }).click();
  }

  return sheet.getByRole("button", { name });
}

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

function layoutShift(page: Page) {
  return page.evaluate(() => {
    const observer = new PerformanceObserver(() => undefined);
    observer.observe({ type: "layout-shift", buffered: true });
    const entries = observer.takeRecords() as (PerformanceEntry & { value: number })[];
    observer.disconnect();

    return entries.reduce((total, entry) => total + entry.value, 0);
  });
}
