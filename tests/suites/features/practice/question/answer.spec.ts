import { expect, type Page } from "@playwright/test";
import { address, enroll } from "~/features/practice/context/student";
import { question } from "~/platform/fixtures/catalog";
import { test } from "~/platform/hosting/site";

test("responder preserva a marca de revisão feita em outra aba", async ({
  page,
  context,
  site,
}) => {
  await enroll(page, site);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const path = address(site, `/questoes/${question}`);
  await page.goto(path);
  const answer = page.getByRole("radio", { name: /A Um/ });
  const highlighted = await answer.evaluate((input) => {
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
  expect(highlighted).toBe(true);
  await expect(answer).toBeChecked();

  const second = await context.newPage();
  await second.goto(path);
  const review = second.getByRole("checkbox", { name: "Revisar depois" });
  await review.click();
  await expect(review).toBeChecked();
  await expect(review.locator("..")).toHaveCSS(
    "background-color",
    await token(second, "--choice"),
  );
  await second.close();

  const form = page.locator(".pr-answer");
  await form.evaluate((node) => {
    node.addEventListener("transitionrun", (event) => {
      if (
        event instanceof TransitionEvent &&
        event.propertyName === "grid-template-rows" &&
        event.target instanceof HTMLElement
      ) {
        event.target.dataset.expanding = "true";
      }
    });
  });
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await expect(form.locator(".pr-answer-reveal[data-expanding]")).toHaveCount(2);
  await expect(form.getByText("Sua resposta", { exact: true })).toHaveCount(0);
  await expect(answer).toBeChecked();
  const key = form.getByRole("radio", { name: /B Dois Gabarito/ });
  await expect(key).toBeVisible();
  await expect(answer.locator("..")).toHaveCSS(
    "background-color",
    await token(page, "--danger-surface"),
  );
  await expect(key.locator("..")).toHaveCSS(
    "background-color",
    await token(page, "--success-surface"),
  );
  await expect(answer.locator("..").locator(".question-pen")).toHaveAttribute(
    "data-kind",
    "wrong",
  );
  await expect(key.locator("..").locator(".question-pen")).toHaveAttribute(
    "data-kind",
    "right",
  );

  const reason = form.getByRole("radio", { name: "Cálculo" });
  await reason.press("Space");
  await expect(reason).toBeFocused();
  const reasonLabel = reason.locator("..");
  await expect(reasonLabel).toHaveCSS("outline-width", "2px");
  await expect
    .poll(() =>
      reasonLabel.evaluate((label) => {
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
      }),
    )
    .toBe(true);

  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Revisar depois" })).toBeChecked();
});

function token(page: Page, name: string) {
  return page.evaluate((property) => {
    const probe = document.createElement("i");
    probe.style.backgroundColor = `var(${property})`;
    document.body.append(probe);
    const color = getComputedStyle(probe).backgroundColor;
    probe.remove();
    return color;
  }, name);
}
