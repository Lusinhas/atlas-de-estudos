import { expect, type Page } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe busca uma aula, registra uma instituição e confere a auditoria", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin`);

  const collections = page.getByRole("table", { name: "Coleções editoriais" });
  await collections.getByRole("link", { name: "Aulas", exact: true }).click();
  const search = page.getByRole("searchbox", { name: "Pesquisar" });
  await search.fill("Unidades do desenho");
  await search.press("Enter");
  await expect(search).toHaveValue("Unidades do desenho");
  const records = page.getByRole("table", { name: "Registros editoriais" });
  const lesson = records.getByRole("row").filter({ has: page.getByRole("rowheader") });
  await expect(lesson).toHaveCount(1);
  await expect(lesson.getByRole("link", { name: "Unidades do desenho" })).toBeVisible();
  await expect(lesson).toContainText("Matemática");
  await expect(lesson).toContainText("Medidas e escalas");

  await page.goto(`${site.origin}/admin/instituicoes`);
  await registerInstitution(page);

  await page.goto(`${site.origin}/admin/auditoria`);
  const history = page.getByRole("table", { name: "Alterações registradas" });
  const changes = history.getByRole("row").filter({ has: page.getByRole("cell") });
  const creation = changes.filter({ has: page.getByText("Criação", { exact: true }) });
  await expect(creation.getByText("Instituição", { exact: true })).toBeVisible();
  const login = changes.filter({ has: page.getByText("Entrada", { exact: true }) });
  await expect(login.getByText("Sessão", { exact: true })).toBeVisible();
  const filter = page.getByRole("searchbox", { name: "Pesquisar" });
  await filter.fill("Criação");
  await filter.press("Enter");
  await expect(changes).toHaveCount(1);
  await expect(creation.getByText("Instituição", { exact: true })).toBeVisible();
});

async function registerInstitution(page: Page) {
  const disclosure = page
    .locator("summary")
    .filter({ hasText: "Cadastrar instituição" });
  await expect(page.getByLabel("Nome completo")).toBeHidden();
  await disclosure.click();
  await expect(page.getByLabel("Nome completo")).toBeVisible();
  await page.getByLabel("Nome completo").fill("Instituto de revisão");
  await page.getByLabel("Sigla", { exact: true }).fill("IR");
  await page.getByLabel("Identificador na URL").fill("instituto-revisao");
  await page.getByRole("button", { name: "Salvar instituição" }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Instituição cadastrada." }),
  ).toHaveCount(1);
  const notice = page.locator(".toast");
  await expect(notice).toContainText("Instituição cadastrada.");
  await notice.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(notice).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Editar registro" })).toBeVisible();
}
