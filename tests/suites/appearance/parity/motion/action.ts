import type { Locator, Page } from "@playwright/test";
import {
  closedPanel,
  type FooterObservation,
  palette,
  recordPointer,
} from "~/appearance/footer";
import { observeAction } from "~/appearance/movement";
import type { MotionTrace } from "~/appearance/movement/values";
import { type Side, selector } from "~/appearance/parity/states/action";
import { requireAvailable } from "./availability";
import type { MotionCase } from "./cases";

export async function measure(
  page: Page,
  side: Side,
  origin: string,
  check: MotionCase,
  reducedMotion: "no-preference" | "reduce",
  output?: string,
): Promise<MotionTrace[] & { footer?: FooterObservation }> {
  await page.emulateMedia({ reducedMotion });
  const open = async () => {
    const response = await page.goto(new URL(check.path, origin).href, {
      waitUntil: "load",
      timeout: 20_000,
    });
    if (response?.status() !== 200) {
      throw new Error(`Rota indisponível: ${check.path} (${response?.status()}).`);
    }

    await requireAvailable(page, output);
  };

  if (check.gesture === "load") {
    return [await observeAction(page, open, false, true)];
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

  const compareFooter =
    check.name === "comentarios" &&
    reducedMotion === "no-preference" &&
    page.viewportSize()?.width === 390;
  const pointer = compareFooter ? await recordPointer(control) : undefined;

  const forward = await observeAction(
    page,
    () => activate(page, control, check, false),
    check.gesture === "link",
    true,
  );
  await requireAvailable(page, output, forward);
  const panel = pointer && (await closedPanel(control, await pointer.jsonValue()));
  await pointer?.dispose();

  const reverse = check.reverse ? locator(check.reverse) : control;
  const backward = await observeAction(
    page,
    () => activate(page, reverse, check, true),
    check.gesture === "link",
    true,
  );
  await requireAvailable(page, output, backward);
  const traces = [forward, backward];
  return panel
    ? Object.assign(traces, { footer: { panel, palette: await palette(control) } })
    : traces;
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
      return target.click({ force: true, noWaitAfter: true, timeout: 15_000 });
    case "toggle":
      return target.click({ force: true, timeout: 15_000 });
  }
}
