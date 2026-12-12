import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { enrol } from "~/platform/accounts";
import { resolved } from "~/platform/browser";
import { test } from "~/platform/hosting/site";
import { useCompact, useNotes, useSections } from "./use";

test("o leitor mantém a resolução, as seções da trilha e as anotações da conta", async ({
  page,
  hasTouch,
  site,
}) => {
  await enrol(page, site);
  await page.goto(`${site.origin}${routes.exemplos}`);
  const summary = page.getByText("Ver resolução e resposta", { exact: true });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const transition = await summary.evaluate((node) => {
    const panel = node.closest("details");
    if (!panel) throw new Error("O exemplo não tem painel de resolução.");
    const css = getComputedStyle(panel, "::details-content");
    return { duration: css.transitionDuration, easing: css.transitionTimingFunction };
  });
  const duration = await resolved(page, "transition-duration", "var(--duration-slow)");
  const easing = await resolved(page, "transition-timing-function", "var(--ease-out)");
  expect(transition.duration.split(", ")).toContain(duration);
  expect(transition.easing.startsWith(easing)).toBe(true);
  await summary.click();
  await expect(
    page.getByText("Multiplique pela escala.", { exact: true }),
  ).toBeVisible();
  const answer = page
    .locator(".st-answer")
    .filter({ has: page.getByRole("heading", { name: "Resposta" }) });
  await expect(answer.getByText("Dez metros.", { exact: true })).toBeVisible();
  await page.getByText("Recolher resolução", { exact: true }).click();
  await expect(answer).not.toBeVisible();

  await page.goto(`${site.origin}${routes.estrategia}?modo=exemplos`);
  const trail = page.getByRole("navigation", { name: "Etapas da estratégia" });
  await expect(trail.getByRole("link", { name: /^Exemplos\b/ })).toHaveCount(0);
  await expect(trail.getByRole("link", { name: /^Teoria\b/ })).toHaveAttribute(
    "aria-current",
    "step",
  );
  await (hasTouch ? useCompact(trail) : useSections(page, trail));
  await useNotes(page);
  await page.keyboard.press("Escape");
  await page.setViewportSize({ width: 320, height: 800 });
  await trail.getByRole("link", { name: /^Exercícios/ }).click();
  const title = page.locator(".st-stage-name");
  await expect(title).toHaveText("Exercícios");
  await expect(page.locator(".st-count")).toHaveText("1");
  await expect
    .poll(() => title.evaluate((node) => node.scrollWidth - node.clientWidth))
    .toBe(0);
});
