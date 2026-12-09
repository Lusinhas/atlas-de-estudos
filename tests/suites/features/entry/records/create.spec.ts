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
  const panel = page.getByRole("region", { name: "Nova instituição" });
  const create = page.getByRole("link", { name: "Criar registro", exact: true });
  await expect(panel).toBeVisible();
  await expect(
    page.locator("summary", { hasText: "Cadastrar instituição" }),
  ).toHaveCount(0);

  await panel.getByRole("button", { name: "Cancelar" }).click();
  await expect(panel).toHaveCount(0);
  await expect(page).toHaveURL(/\/admin\/instituicoes$/);
  await expect(create).toBeFocused();
  await create.click();
  await expect(panel).toBeVisible();
  await expect(page.getByRole("heading", { name: "Nova instituição" })).toBeFocused();
  await expect(panel.getByLabel("Nome completo")).toBeVisible();

  await page.goto(`${site.origin}/admin/arquivos`);
  await expect(page.getByRole("region", { name: "Novo arquivo" })).toHaveCount(0);
  await page.getByRole("link", { name: "Criar registro", exact: true }).click();
  await expect(page.getByRole("region", { name: "Novo arquivo" })).toBeVisible();

  await page.goto(`${site.origin}/admin/questoes/novo`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Nova questão");
});
