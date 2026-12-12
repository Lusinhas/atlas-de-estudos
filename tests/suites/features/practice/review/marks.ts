import { type BrowserContext, expect, type Locator } from "@playwright/test";
import { token } from "~/platform/browser";

export function pickWithTransition(answer: Locator) {
  return answer.evaluate((input) => {
    const badge = input.parentElement?.querySelector("strong");
    if (!badge) {
      throw new Error("A alternativa precisa de uma letra.");
    }

    getComputedStyle(badge).backgroundColor;
    (input as HTMLInputElement).click();
    return badge
      .getAnimations()
      .some(
        (item) =>
          item instanceof CSSTransition &&
          item.transitionProperty === "background-color",
      );
  });
}

export async function markReview(context: BrowserContext, path: string) {
  const second = await context.newPage();
  await second.goto(path);
  const review = second.getByRole("checkbox", { name: "Revisar depois" });
  await review.click();
  await expect(review).toBeChecked();
  await expect(review.locator("..")).toHaveCSS(
    "background-color",
    await token(second, "--choice", "background-color"),
  );
  await second.close();
}

export function watchReveal(form: Locator) {
  return form.evaluate((node) => {
    node.addEventListener("transitionrun", (event) => {
      if (
        event instanceof TransitionEvent &&
        event.propertyName === "grid-template-rows" &&
        event.target instanceof HTMLElement
      ) {
        if (event.target.hasAttribute("data-closing")) {
          node.setAttribute("data-collapsing", "true");
        } else {
          event.target.dataset.expanding = "true";
        }
      }
    });
  });
}

export function outlineInside(reasonLabel: Locator) {
  return reasonLabel.evaluate((label) => {
    const slot = label.closest(".pr-answer-reveal > div")?.getBoundingClientRect();
    const box = label.getBoundingClientRect();
    const css = getComputedStyle(label);
    const inset =
      Number.parseFloat(css.outlineWidth) + Number.parseFloat(css.outlineOffset);

    return (
      !!slot &&
      box.top - inset >= slot.top &&
      box.right + inset <= slot.right &&
      box.bottom + inset <= slot.bottom &&
      box.left - inset >= slot.left
    );
  });
}
