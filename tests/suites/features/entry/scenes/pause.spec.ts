import { expect, type Page, test } from "@playwright/test";
import { hero } from "./frames";

test.use({ reducedMotion: "no-preference" });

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

function measure(nodes: Element[]) {
  return nodes.map((node) => {
    const { width, height } = node.getBoundingClientRect();

    return [width, height];
  });
}
