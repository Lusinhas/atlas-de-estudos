import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { token } from "~/platform/browser";
import { question } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";
import { markReview, outlineInside, pickWithTransition, watchReveal } from "./marks";

test("responder preserva a marca de revisão feita em outra aba", async ({
  page,
  context,
  site,
}) => {
  await enrol(page, site);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const path = address(site, `/questoes/${question}`);
  await page.goto(path);
  const answer = page.getByRole("radio", { name: /A Um/ });
  const highlighted = await pickWithTransition(answer);
  expect(highlighted).toBe(true);
  await expect(answer).toBeChecked();

  await markReview(context, path);

  const form = page.locator(".pr-answer");
  await watchReveal(form);
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await expect(form.locator(".pr-answer-reveal[data-expanding]")).toHaveCount(2);
  await expect(form.getByText("Sua resposta", { exact: true })).toHaveCount(0);
  await expect(answer).toBeChecked();
  const key = form.getByRole("radio", { name: /B Dois Gabarito/ });
  await expect(key).toBeVisible();
  await expect(answer.locator("..")).toHaveCSS(
    "background-color",
    await token(page, "--danger-surface", "background-color"),
  );
  await expect(key.locator("..")).toHaveCSS(
    "background-color",
    await token(page, "--success-surface", "background-color"),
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
  await expect.poll(() => outlineInside(reasonLabel)).toBe(true);

  await page.reload();
  await expect(page.getByRole("checkbox", { name: "Revisar depois" })).toBeChecked();

  await watchReveal(form);
  await key.check();
  await page.getByRole("button", { name: "Atualizar resposta" }).click();
  await expect(form).toHaveAttribute("data-collapsing", "true");
  await expect(form.locator(".pr-classification")).toHaveCount(0);
});
