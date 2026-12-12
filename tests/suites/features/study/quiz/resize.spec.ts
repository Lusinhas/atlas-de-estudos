import { expect, test } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { hydrated } from "~/platform/browser";

test("a correção cresce e pode ser recolhida a meio caminho", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(routes.leitura);
  const sheet = page.locator("#confira .question-sheet");
  await hydrated(sheet.getByRole("radio").first());
  await page.evaluate(() => document.fonts.ready);

  const steps = await sheet.evaluate(async (card: HTMLElement) => {
    const next = () => new Promise((done) => requestAnimationFrame(done));
    function measure(fraction: number) {
      const motion = card.getAnimations().find((item) => item.id === "atlas-size");

      if (!motion?.effect) {
        throw new Error("A altura da folha mudou sem transição.");
      }

      motion.pause();
      motion.currentTime = Number(motion.effect.getComputedTiming().endTime) * fraction;

      return card.offsetHeight;
    }

    const initial = card.offsetHeight;
    card.querySelector("input")?.click();
    await next();
    const partial = measure(0.15);
    const full = measure(0.95);
    measure(0.15);
    card.querySelector("button")?.click();
    await next();
    const reversal = measure(0);
    const closing = measure(0.15);
    const final = measure(1);

    return { initial, partial, full, reversal, closing, final };
  });

  expect(steps.partial).toBeGreaterThan(steps.initial);
  expect(steps.full).toBeGreaterThan(steps.partial);
  expect(steps.reversal).toBeCloseTo(steps.partial, 0);
  expect(steps.closing).toBeLessThan(steps.reversal);
  expect(steps.closing).toBeGreaterThan(steps.initial);
  expect(steps.final).toBe(steps.initial);
  await expect(sheet.getByRole("radio").first()).toBeFocused();
});

test("a correção respeita a pausa mesmo com movimento permitido no sistema", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => localStorage.setItem("atlas-motion", "paused"));
  await page.goto(routes.leitura);
  const sheet = page.locator("#confira .question-sheet");
  await hydrated(sheet.getByRole("radio").first());
  const moving = await sheet.evaluate(async (card: HTMLElement) => {
    card.querySelector("input")?.click();
    await new Promise((done) => requestAnimationFrame(done));

    return card.getAnimations().some((item) => item.id === "atlas-size");
  });

  await expect(sheet.getByRole("status")).toBeFocused();
  expect(moving).toBe(false);
});
