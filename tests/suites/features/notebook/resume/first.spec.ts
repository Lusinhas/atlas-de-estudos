import { type BrowserContext, expect, type Page, test } from "@playwright/test";
import { notebookSite, type Site } from "~/features/notebook/account/site";
import { freshPage, holdPull, pushed } from "~/features/notebook/seeds/sync";
import { admit, student } from "~/platform/accounts";
import { hydrated } from "~/platform/browser";

test.describe.configure({ timeout: 90_000 });

type Frame = { top: number; shown: boolean };
type Watched = Window & { samples?: Frame[]; held?: Animation };

test("na primeira visita, as seções deslizam junto com o painel, sem salto", async ({
  page,
  context,
  browser,
}) => {
  const site = await notebookSite();

  try {
    await withRecords(site, page, context);
    const { other, fresh, release } = await freshPage(browser, page, context);

    try {
      await fresh.emulateMedia({ reducedMotion: "no-preference" });
      await fresh.goto(site.origin);
      const resume = fresh.getByRole("region", { name: "Continuar estudando" });
      await expect(resume).toHaveAttribute("aria-busy", "true");
      await hydrated(resume);
      await fresh.evaluate(holdSize);

      release();
      await expect(resume).toHaveAttribute("aria-busy", "false");

      const tops = await fresh.evaluate(glide);
      const steps = tops.slice(1).map((top, index) => top - tops[index]);
      const travel = (tops.at(-1) ?? 0) - tops[0];

      expect(travel, tops.join(" ")).toBeGreaterThan(40);
      expect(Math.min(...steps), tops.join(" ")).toBeGreaterThanOrEqual(0);
      expect(Math.max(...steps), tops.join(" ")).toBeLessThan(travel * 0.6);
      expect(steps.filter((step) => step > 0).length).toBeGreaterThanOrEqual(4);
    } finally {
      await other.close();
    }
  } finally {
    await site.close();
  }
});

test("na primeira visita com movimento reduzido, nada visível abaixo se move", async ({
  page,
  context,
  browser,
}) => {
  const site = await notebookSite();

  try {
    await withRecords(site, page, context);
    const { other, fresh, release } = await freshPage(browser, page, context);

    try {
      await fresh.emulateMedia({ reducedMotion: "reduce" });
      await fresh.addInitScript(watchFrames);
      await fresh.goto(site.origin);
      const resume = fresh.getByRole("region", { name: "Continuar estudando" });
      await expect(resume).toHaveAttribute("aria-busy", "true");
      await expect(fresh.locator("section.paths")).toBeHidden();

      release();
      await expect(resume).toHaveAttribute("aria-busy", "false");
      await expect(fresh.getByRole("region", { name: "Para hoje" })).toBeVisible();
      await expect(fresh.locator("section.paths")).toBeVisible();
      await fresh.waitForTimeout(500);

      const shown = (await frames(fresh)).filter((frame) => frame.shown);
      const tops = new Set(shown.map((frame) => frame.top));

      expect(shown.length).toBeGreaterThan(0);
      expect(tops.size, [...tops].join(" ")).toBe(1);
    } finally {
      await other.close();
    }
  } finally {
    await site.close();
  }
});

test("a conta nova espera com a altura exata do estado vazio", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    const release = await holdPull(page);

    await page.goto(site.origin);
    const resume = page.getByRole("region", { name: "Continuar estudando" });
    await expect(resume).toHaveAttribute("aria-busy", "true");
    await expect(resume.locator(".resume-waiting .skeleton")).toHaveCount(3);
    await expect(
      resume.getByRole("heading", { name: "Nenhum estudo recente" }),
    ).toHaveCount(0);
    const waiting = await height(resume);
    const paths = await top(page);

    release();
    await expect(resume).toHaveAttribute("aria-busy", "false");
    await expect(
      resume.getByRole("heading", { name: "Nenhum estudo recente" }),
    ).toBeVisible();
    expect(await height(resume)).toBe(waiting);
    expect(await top(page)).toBe(paths);
  } finally {
    await site.close();
  }
});

async function withRecords(site: Site, page: Page, context: BrowserContext) {
  const { token } = await student(site);

  await admit(context, site, token);
  await pushed(page, site);
}

function height(region: ReturnType<Page["getByRole"]>) {
  return region.evaluate((node) => node.getBoundingClientRect().height);
}

function top(page: Page) {
  return page
    .locator("section.paths")
    .evaluate((node) => node.getBoundingClientRect().top + scrollY);
}

async function frames(page: Page) {
  return page.evaluate(() => (window as Watched).samples ?? []);
}

function holdSize() {
  const animate = Element.prototype.animate;

  Element.prototype.animate = function (
    this: Element,
    keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
    options?: number | KeyframeAnimationOptions,
  ) {
    const motion = animate.call(this, keyframes, options);

    if (motion.id === "atlas-size" && this.matches(".dash-study")) {
      motion.pause();
      (window as Watched).held = motion;
    }

    return motion;
  };
}

function glide() {
  const motion = (window as Watched).held;
  const paths = document.querySelector("section.paths");
  const end = Number(motion?.effect?.getComputedTiming().endTime ?? 0);
  const tops = Array.from({ length: 21 }, (_, step) => {
    if (motion) {
      motion.currentTime = (end * step) / 20;
    }

    return Math.round((paths?.getBoundingClientRect().top ?? 0) + scrollY);
  });

  motion?.finish();

  return tops;
}

function watchFrames() {
  const frames: Frame[] = [];
  const start = performance.now();
  const tick = () => {
    const paths = document.querySelector("section.paths");

    if (paths) {
      frames.push({
        top: Math.round(paths.getBoundingClientRect().top + scrollY),
        shown: getComputedStyle(paths).visibility === "visible",
      });
    }

    if (performance.now() - start < 3000) {
      requestAnimationFrame(tick);
    }
  };

  (window as Watched).samples = frames;
  requestAnimationFrame(tick);
}
