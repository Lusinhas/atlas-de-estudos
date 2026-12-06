import type { Locator, Page } from "@playwright/test";
import { observeAction } from "~/appearance/movement";
import { type Side, selector } from "~/appearance/parity/states/action";
import type { MotionCase } from "./cases";

export async function measure(
  page: Page,
  side: Side,
  origin: string,
  check: MotionCase,
  reducedMotion: "no-preference" | "reduce",
) {
  await page.emulateMedia({ reducedMotion });
  const open = async () => {
    const response = await page.goto(new URL(check.path, origin).href, {
      waitUntil: "load",
      timeout: 20_000,
    });
    if (response?.status() !== 200) {
      throw new Error(`Rota indisponível: ${check.path} (${response?.status()}).`);
    }
  };

  if (check.gesture === "load") {
    return [await observeAction(page, open)];
  }

  await open();
  if (!check.trigger) {
    throw new Error("Controle de movimento indefinido.");
  }

  await page.evaluate(() => document.fonts.ready);
  const locator = (target: NonNullable<MotionCase["trigger"]>) =>
    page.locator(selector(target, side)).filter({ visible: true }).first();
  const control = locator(check.trigger);
  await control.evaluate((el) =>
    el.scrollIntoView({ block: "center", behavior: "instant" }),
  );

  const forward = await observeAction(
    page,
    () => activate(page, control, check, false),
    check.gesture === "link",
  );
  const reverse = check.reverse ? locator(check.reverse) : control;
  const backward = await observeAction(
    page,
    () => activate(page, reverse, check, true),
    check.gesture === "link",
  );
  return [forward, backward];
}

async function activate(page: Page, target: Locator, check: MotionCase, back: boolean) {
  switch (check.gesture) {
    case "hover":
      return back
        ? page.mouse.move(0, 0)
        : target.hover({ force: true, timeout: 15_000 });
    case "focus":
      return back ? target.blur() : target.focus({ timeout: 15_000 });
    case "link":
    case "toggle":
      return target.click({ force: true, timeout: 15_000 });
  }
}
