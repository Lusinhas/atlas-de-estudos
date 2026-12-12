import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { address, atlas, expectBelow, publish, watchTransition } from "./bibliography";

test("as fontes da aula ficam numa seção retrátil abaixo do painel da teoria", async ({
  page,
  site,
}) => {
  await publish(site);
  await page.emulateMedia({ reducedMotion: "no-preference" });

  await page.goto(`${site.origin}${address}`);
  const panel = page.locator(".st-stage");
  const sources = page.getByRole("group", { name: "Fontes da aula" });
  const summary = sources.locator("summary");
  const works = sources.getByRole("listitem");
  const link = sources.getByRole("link", { name: /^Atlas escolar/ });

  await expect(sources).toBeVisible();
  await expect(panel.locator(".st-margin, .st-bibliography")).toHaveCount(0);
  await expect(panel.getByText("Fonte", { exact: true })).toHaveCount(0);
  await expect(summary).toContainText("2 obras");
  await expect(sources).not.toHaveAttribute("open");
  await expect(sources.locator("li").first()).toBeHidden();

  await watchTransition(sources);
  await summary.click();
  await expect(sources).toHaveAttribute("data-test-transition", "opening");
  await expect(sources).toHaveAttribute("open", "");
  await expect(works).toHaveCount(2);
  await expect(link).toHaveAttribute("href", atlas);
  await expect(link).toHaveAttribute("target", "_blank");
  await expect(link).toContainText("(abre em nova aba)");
  await expect(works.first()).toContainText("IBGE");
  await expect(works.first()).toContainText("Citada em: Escala do desenho, Em resumo");
  await expect(sources.getByText("Fonte", { exact: true })).toHaveCount(0);
  await expect(sources.getByRole("link", { name: /^Sensoriamento/ })).toHaveAttribute(
    "target",
    "_blank",
  );
  await expectBelow(page, panel, sources);

  await summary.press("Enter");
  await expect(sources).toHaveAttribute("data-test-transition", "closing");
  await expect(sources).not.toHaveAttribute("open");
  await expect(sources.locator("li").first()).toBeHidden();
});

test("as fontes da aula não aparecem fora da teoria", async ({ page, site }) => {
  await publish(site);

  await page.goto(`${site.origin}${address}?modo=exercicios`);
  const active = page
    .getByRole("navigation", { name: "Etapas da aula" })
    .locator('a[aria-current="step"]');

  await expect(active).toHaveAttribute("href", `${address}?modo=exercicios`);
  await expect(page.locator(".st-stage")).toBeVisible();
  await expect(page.getByRole("group", { name: "Fontes da aula" })).toHaveCount(0);
});
