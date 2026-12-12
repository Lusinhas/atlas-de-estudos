import { expect, type Page, test } from "@playwright/test";
import { hydrated } from "~/platform/browser";
import { visibleClear } from "./controls";

test("com um só filtro, o × do filtro basta e Limpar filtros fica de fora", async ({
  page,
}, { project }) => {
  await page.goto("/aulas?formato=base");
  const form = page.locator("form[data-filters]");
  const search = form.getByRole("searchbox", { name: "Pesquisar" });

  await expect(form.locator(".filters-clear")).toHaveAttribute(
    "data-clear",
    "repeated",
  );
  await expect(visibleClear(page)).toHaveCount(0);

  if (project.name === "celular") {
    await expect(
      form.getByRole("link", { name: /^Remover filtro Formato:/u }),
    ).toBeVisible();
    return;
  }

  await expect(
    form.getByRole("link", { name: "Remover filtro Formato" }),
  ).toBeVisible();
  await search.fill("Atlas");
  await expect(visibleClear(page)).toHaveCount(1);
  await search.fill("");
  await expect(visibleClear(page)).toHaveCount(0);
});

test("escolher o primeiro filtro não faz Limpar filtros piscar", async ({ page }, {
  project,
}) => {
  test.skip(
    project.name === "celular",
    "No celular, a limpeza fica nos filtros aplicados.",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/questoes");
  await hydrated(page.locator("#busca-global input[name=busca]"));
  const form = page.locator("form[data-filters]");
  const clear = form.locator(".filters-clear");
  const results = page.locator("[data-catalog-results]");
  const started = await form.evaluateHandle((node) => {
    const names: string[] = [];
    node.addEventListener("animationstart", ({ target }) => {
      names.push((target as Element).getAttribute("class") ?? "");
    });
    return names;
  });

  await choose(page, "instituicoes");
  await expect(page).toHaveURL(/\?instituicoes=[^&]+$/u);
  await expect(results).not.toHaveAttribute("aria-busy", /./);
  await expect(form.getByRole("link", { name: "Remover filtro Banca" })).toBeVisible();
  await expect(clear).toHaveAttribute("data-clear", "repeated");
  expect((await started.jsonValue()).join(" ")).not.toContain("filters-clear");

  await choose(page, "anos");
  await expect(visibleClear(page)).toHaveCount(1);
  await expect(clear).toHaveAttribute("data-clear", "active");
  expect((await started.jsonValue()).join(" ")).toContain("filters-clear");
  await form.getByRole("link", { name: "Remover filtro Ano" }).click();
  await expect(page).toHaveURL(/\?instituicoes=[^&]+$/u);
  await expect(clear).toHaveAttribute("data-clear", "repeated");
  await expect(visibleClear(page)).toHaveCount(0);
});

async function choose(page: Page, facet: string) {
  const form = page.locator("form[data-filters]");

  await form.locator(`[data-filter-key="open:${facet}"]`).click();
  await form
    .locator(`#questoes-${facet} .filters-option:not([aria-current])`)
    .first()
    .click();
}
