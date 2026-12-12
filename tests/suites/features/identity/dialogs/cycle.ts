import { expect, type Locator, type Page } from "@playwright/test";

export const still = /^0s(, 0s)*$/;
export const moving = /[1-9]/;

interface Target {
  opener: Locator;
  dialog: Locator;
  title: string;
}

export function watchDialogs(page: Page) {
  return page.evaluate(() => {
    document.addEventListener("transitionrun", (event) => {
      const dialog = event.target;
      if (!(dialog instanceof HTMLDialogElement) || event.propertyName !== "opacity") {
        return;
      }

      const closing = dialog.hasAttribute("data-closing");
      const root = document.documentElement.dataset;
      if (event.pseudoElement === "::backdrop") {
        root.backdropExit = String(closing && dialog.matches(":modal"));
      } else if (closing) {
        root.dialogExit = String(dialog.matches(":modal"));
      } else {
        dialog.dataset.entered = event.propertyName;
      }
    });
  });
}

export async function cycle(
  page: Page,
  { opener, dialog, title }: Target,
  reducedMotion: "no-preference" | "reduce",
  cancel: boolean,
) {
  await page.emulateMedia({ reducedMotion });
  await opener.press("Enter");
  await expect(dialog).toBeVisible();
  expect(await dialog.evaluate((node) => node.contains(document.activeElement))).toBe(
    true,
  );
  await expect(dialog.getByRole("heading", { name: title })).toHaveCSS(
    "outline-style",
    "none",
  );
  const reduced = reducedMotion === "reduce";
  if (reduced) {
    await expect(dialog).toHaveCSS("transition-duration", still);
    await expect(dialog).not.toHaveAttribute("data-entered");
  } else {
    await expect(dialog).toHaveAttribute("data-entered", "opacity");
    await expect(dialog).toHaveCSS("transition-duration", moving);
    await dialog.evaluate((node) =>
      Promise.allSettled(node.getAnimations().map((motion) => motion.finished)),
    );
  }

  expect(
    await dialog.evaluate(
      (node) => getComputedStyle(node, "::backdrop").transitionDuration,
    ),
  ).toMatch(reduced ? still : moving);
  const pageRoot = page.locator("html");
  await pageRoot.evaluate((root) => {
    root.removeAttribute("data-dialog-exit");
    root.removeAttribute("data-backdrop-exit");
  });
  if (cancel) {
    await dialog.getByRole("button", { name: "Cancelar" }).click();
  } else {
    await page.keyboard.press("Escape");
  }

  if (!reduced) {
    await expect(pageRoot).toHaveAttribute("data-dialog-exit", "true");
    await expect(pageRoot).toHaveAttribute("data-backdrop-exit", "true");
  }

  await expect(dialog).toHaveCount(0);
  await expect(opener).toBeFocused();
  if (reduced) {
    await expect(pageRoot).not.toHaveAttribute("data-dialog-exit");
  }
}
