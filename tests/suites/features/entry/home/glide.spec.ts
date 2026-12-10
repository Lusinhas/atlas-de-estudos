import { expect, type Locator, type Page } from "@playwright/test";
import { test } from "~/platform/hosting/site";

type Held = Window & { glide?: Animation };

test.use({ accessRequired: true });

test("Como funciona desliza até as seções de estudo e as destaca", async ({
  page,
  site,
  hasTouch,
}) => {
  const opener = hasTouch
    ? page.getByRole("main").getByRole("link", { name: "Conhecer o Atlas" })
    : page.getByRole("banner").getByRole("link", { name: "Como funciona" });
  const paths = page.getByRole("region", { name: "Seções de estudo" });

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${site.origin}/`);
  await hold(page);
  await press(opener, hasTouch);
  await expect(page).toHaveURL(`${site.origin}/#plataforma`);
  expect(await held(page)).toBe(false);
  const end = await top(page);

  expect(end).toBeGreaterThan(0);
  await expect(paths).not.toHaveAttribute("data-arrived");

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/`);
  await hold(page);
  await press(opener, hasTouch);
  await expect(page).toHaveURL(`${site.origin}/#plataforma`);
  expect(await held(page)).toBe(true);
  const steps = [await top(page)];

  for (const progress of [0.25, 0.5, 0.75]) {
    steps.push(await seek(page, progress));
  }

  expect(steps[0]).toBe(0);
  expect(new Set(steps).size).toBe(steps.length);
  expect(steps).toEqual([...steps].sort((a, b) => a - b));
  expect(steps.at(-1)).toBeLessThan(end);
  await page.evaluate(() => (window as Held).glide?.play());
  await expect(paths).toHaveAttribute("data-arrived", "");
  expect(await top(page)).toBe(end);
  await expect(page.locator("#plataforma:target")).toBeAttached();
  await expect(paths).not.toHaveAttribute("data-arrived");

  await page.goBack();
  await expect(page).toHaveURL(`${site.origin}/`);
  await expect.poll(() => top(page)).toBe(0);
});

test("Perguntas frequentes desliza até Sobre o Atlas e destaca a caixa", async ({
  page,
  site,
  hasTouch,
}) => {
  test.skip(hasTouch, "No celular, a barra pública esconde os atalhos.");
  const about = page.getByRole("region", { name: "Sobre o Atlas" });

  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/`);
  await page
    .getByRole("banner")
    .getByRole("link", { name: "Perguntas frequentes" })
    .click();
  await expect(about).toHaveAttribute("data-arrived", "");
  await expect(page).toHaveURL(`${site.origin}/#sobre-o-atlas`);
  await expect(page.locator("#sobre-o-atlas:target")).toBeAttached();
  await expect(about).not.toHaveAttribute("data-arrived");
});

function hold(page: Page) {
  return page.evaluate(() => {
    addEventListener(
      "click",
      () => {
        const glide = document
          .getAnimations()
          .find((motion) => motion.id === "atlas-glide");

        glide?.pause();
        (window as Held).glide = glide;
      },
      { once: true },
    );
  });
}

function press(opener: Locator, hasTouch: boolean) {
  return hasTouch ? opener.tap() : opener.click();
}

function held(page: Page) {
  return page.evaluate(() => (window as Held).glide !== undefined);
}

function top(page: Page) {
  return page.evaluate(() => Math.round(scrollY));
}

function seek(page: Page, progress: number) {
  return page.evaluate(async (share) => {
    const glide = (window as Held).glide;
    const duration = Number(glide?.effect?.getTiming().duration ?? 0);

    if (glide) {
      glide.currentTime = duration * share;
    }

    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
    return Math.round(scrollY);
  }, progress);
}
