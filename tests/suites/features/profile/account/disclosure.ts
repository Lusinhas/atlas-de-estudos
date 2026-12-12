import { expect, type Page } from "@playwright/test";

export async function expectDisclosure(page: Page, name: string) {
  const field = page.locator(`input[name="${name}"]`);
  const panel = page.locator("details").filter({ has: field });
  const summary = panel.locator("summary");
  await panel.evaluate((details) => {
    details.addEventListener("transitionrun", (event) => {
      if (
        event instanceof TransitionEvent &&
        event.propertyName === "--panel-opacity"
      ) {
        const state = details.hasAttribute("open") ? "opening" : "closing";
        details.setAttribute("data-test-transition", state);
      }
    });
  });

  await summary.press("Enter");
  await expect(panel).toHaveAttribute("data-test-transition", "opening");
  await expect(field).toBeVisible();
  expect(
    await panel.evaluate(
      (details) => getComputedStyle(details, "::details-content").transitionProperty,
    ),
  ).toContain("grid-template-rows");
  await panel.evaluate(async (details) => {
    const animations = details.getAnimations({ subtree: true });
    await Promise.all(animations.map((animation) => animation.finished));
  });
  await expectSaveRing(panel);

  await summary.press("Space");
  await expect(summary).toBeFocused();
  await page.keyboard.press("Tab");
  expect(
    await panel.evaluate((details) => details.contains(document.activeElement)),
  ).toBe(false);
  await expect(panel).toHaveAttribute("data-test-transition", "closing");
  await expect(field).toBeHidden();
}

export async function expectSaveRing(panel: ReturnType<Page["locator"]>) {
  const form = panel.locator("form");
  await expect(form).toHaveCSS("border-radius", "0px");
  await expect(panel.locator("summary")).toHaveCSS("border-radius", "0px");
  const save = form.getByRole("button", { name: /^Salvar/ });
  await save.focus();
  const fit = await save.evaluate((button) => {
    const wrapper = button.closest(".disclosure-content");
    const form = button.closest("form");
    if (!wrapper || !form) {
      throw new Error("O botão Salvar precisa estar dentro da seção expansível.");
    }

    const frame = wrapper.getBoundingClientRect();
    const bounds = button.getBoundingClientRect();
    const css = getComputedStyle(button);
    const outline = parseFloat(css.outlineWidth) + parseFloat(css.outlineOffset);

    return {
      divider: Math.abs(frame.width - form.getBoundingClientRect().width) < 1,
      focus:
        css.outlineStyle === "solid" &&
        bounds.left - frame.left >= outline &&
        frame.bottom - bounds.bottom >= outline,
    };
  });
  expect(fit).toEqual({ divider: true, focus: true });
}
