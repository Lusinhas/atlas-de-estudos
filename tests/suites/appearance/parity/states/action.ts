import { expect, type Page } from "@playwright/test";

export const stateTimeout = 12_000;

export type Target = string | { reference: string; candidate: string };
export type Side = "reference" | "candidate";
export type Step =
  | {
      method: "click" | "focus" | "keyboard-focus" | "hover" | "hold" | "open";
      target: Target;
    }
  | { method: "fill" | "select" | "value"; target: Target; value: string }
  | { method: "wait"; target: Target }
  | { method: "reload" };

export function selector(target: Target, side: Side) {
  return typeof target === "string" ? target : target[side];
}

export function stateRegion(page: Page, side: Side, target: Target) {
  return page.locator(selector(target, side));
}

export async function applySteps(
  page: Page,
  side: Side,
  steps: Step[],
  timeout = stateTimeout,
) {
  for (const step of steps) {
    if (step.method === "reload") {
      await page.reload({ waitUntil: "domcontentloaded", timeout: 30_000 });
      continue;
    }

    const control = stateRegion(page, side, step.target);

    switch (step.method) {
      case "click":
        await control.click({ timeout });
        break;
      case "open": {
        const summary = control.locator(":scope > summary");
        await expect(control).toBeVisible({ timeout });
        if ((await control.getAttribute("open")) !== null) {
          await summary.click({ timeout });
          await expect(control).not.toHaveAttribute("open", { timeout });
        }

        await summary.click({ timeout });
        break;
      }
      case "keyboard-focus":
        await page.keyboard.press("Tab");
        await control.focus({ timeout });
        break;
      case "focus":
        await control.focus({ timeout });
        break;
      case "hold":
      case "hover":
        await control.evaluate((node) => {
          node.scrollIntoView({
            block: "center",
            inline: "nearest",
            behavior: "instant",
          });
        });
        await control.hover({ timeout });
        if (step.method === "hold") {
          await page.mouse.down();
        }

        await control.evaluate(
          async (node) => {
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => resolve()),
            );
            const running = node
              .getAnimations({ subtree: true })
              .filter(
                (animation) => animation.effect?.getTiming().iterations !== Infinity,
              );

            await Promise.allSettled(running.map((animation) => animation.finished));
          },
          undefined,
          { timeout },
        );
        break;
      case "fill":
        await control.fill(step.value, { timeout });
        break;
      case "select":
        await control.selectOption({ label: step.value }, { timeout });
        break;
      case "wait":
        await control.waitFor({ state: "visible", timeout });
        break;
      case "value":
        await expect(control).toHaveValue(step.value, { timeout });
        break;
    }
  }

  const last = steps.at(-1)?.method;
  if (last !== "hover" && last !== "hold") {
    await page.mouse.move(0, 0);
  }
}
