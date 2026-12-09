import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("toda coleção cria registros pela ação do cabeçalho e pela visão geral", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin`);

  for (const name of ["Instituições", "Arquivos", "Questões"]) {
    await expect(
      page.getByRole("link", { name: `Criar registro em ${name}` }),
    ).toBeVisible();
  }

  await page.getByRole("link", { name: "Criar registro em Instituições" }).click();
  await expect(page).toHaveURL(/\/admin\/instituicoes#criar$/);
  const panel = page.locator("details#criar");
  await expect(panel).toHaveJSProperty("open", true);

  await panel.locator("summary").click();
  await expect(panel).toHaveJSProperty("open", false);
  await page.getByRole("link", { name: "Criar registro", exact: true }).click();
  await expect(panel).toHaveJSProperty("open", true);
  await expect(panel.getByLabel("Nome completo")).toBeVisible();

  await page.goto(`${site.origin}/admin/questoes/novo`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nova questão");
});
