import { expect, type Page } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { hero, recordScenes } from "./frames";

test.use({ reducedMotion: "no-preference" });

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

test("as cenas da página nova só desenham depois da troca de página", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await db
    .prepare("UPDATE courses SET icon_preset = 'calculator' WHERE slug = 'matematica'")
    .run();

  const ready = '[data-emblem="calculator"] .scene canvas[data-ready]';
  await page.goto(`${site.origin}/treinos/estrategias`);
  await page.addInitScript(recordScenes, ready);

  const sections = page.getByRole("navigation", { name: "Seções dos treinos" });

  await sections.getByRole("link", { name: "Treinos por disciplina" }).click();
  await expect(page.locator(ready)).toBeAttached();
  const stored = await page.evaluate(() => sessionStorage.getItem("test:scenes"));
  const scenes = JSON.parse(stored ?? "null");

  expect(scenes.finished).toBeGreaterThan(0);
  expect(scenes.ready).toBeGreaterThanOrEqual(scenes.finished);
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

function layoutShift(page: Page) {
  return page.evaluate(() => {
    const observer = new PerformanceObserver(() => undefined);
    observer.observe({ type: "layout-shift", buffered: true });
    const entries = observer.takeRecords() as (PerformanceEntry & { value: number })[];
    observer.disconnect();

    return entries.reduce((total, entry) => total + entry.value, 0);
  });
}
