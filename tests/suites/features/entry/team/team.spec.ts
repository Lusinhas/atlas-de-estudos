import { expect, type Page } from "@playwright/test";
import { enterTeam, holdLogin } from "~/platform/accounts";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe entra na instalação aberta após corrigir suas credenciais", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/admin`);
  const heading = page.getByRole("heading", { name: "Acesso da equipe", level: 1 });
  await expect(heading).toBeVisible();
  await expect(page.getByText(/Entre para revisar e publicar/)).toBeVisible();
  await expectCard(page);

  const user = page.getByLabel("Usuário", { exact: true });
  const password = page.getByLabel("Senha", { exact: true });
  await user.fill(editor);
  await password.fill(crypto.randomUUID());
  const submit = page.getByRole("button", { name: "Entrar na área editorial" });
  const attempts = await holdLogin(page);
  await submit.press("Enter");
  const pending = page.getByRole("button", { name: "Aguarde…" });
  await expect(pending).toBeFocused();
  await expect(pending).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Enter");
  const refused = attempts.release();
  expect((await refused).status()).toBe(401);
  await expectRefusal(page, user, password);
  expect(attempts.count()).toBe(1);

  await password.fill(site.password);
  await submit.click();
  await expect(
    page.getByRole("heading", { name: "Visão geral", level: 1 }),
  ).toBeVisible();
  await expect(page.getByRole("table", { name: "Coleções editoriais" })).toBeVisible();
  await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);
  await page.goto(`${site.origin}/admin/conta`);
  await expect(page.getByLabel("Senha atual", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Nova senha", { exact: true })).toBeVisible();
  await expect(page.locator('a[href="/admin/estudantes"]').first()).toHaveText(
    "Contas",
  );
});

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

test("a exclusão de um registro pede confirmação e pode ser cancelada", async ({
  page,
  site,
}) => {
  const headers = { Origin: site.origin };
  await enterTeam(page, site);
  const { csrfToken } = await (
    await page.request.get(`${site.origin}/api/admin/me`)
  ).json();
  const created = await page.request.post(`${site.origin}/api/admin/institutions`, {
    headers: { ...headers, "X-CSRF-Token": csrfToken },
    data: {
      name: "Instituto descartável",
      shortName: "ID",
      slug: "instituto-descartavel",
    },
  });
  expect(created.ok()).toBe(true);
  const { id } = await created.json();
  await page.goto(`${site.origin}/admin/instituicoes/${encodeURIComponent(id)}`);

  const remove = page.getByRole("button", { name: "Excluir registro" });
  const dialog = page.getByRole("dialog", { name: "Excluir este registro?" });
  await remove.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(remove).toBeFocused();

  await remove.click();
  const deleted = page.waitForResponse(
    (response) => response.request().method() === "DELETE",
  );
  await dialog.getByRole("button", { name: "Excluir registro" }).click();
  expect((await deleted).ok()).toBe(true);
  await expect(page).toHaveURL(`${site.origin}/admin/instituicoes`);
  const records = page.getByRole("table", { name: "Instituições" });
  await expect(records.getByRole("rowheader")).toHaveCount(1);
  await expect(records).not.toContainText("Instituto descartável");
});

async function expectCard(page: Page) {
  const card = page.locator(".identity-card");
  const geometry = await card.evaluate((node) => {
    const bounds = node.getBoundingClientRect();
    const main = document.getElementById("conteudo")?.getBoundingClientRect();
    return {
      width: bounds.width,
      centered: main
        ? Math.abs(bounds.left + bounds.width / 2 - (main.left + main.width / 2))
        : 99,
      top: bounds.top,
    };
  });

  expect(geometry.width).toBeLessThanOrEqual(441);
  expect(geometry.centered).toBeLessThan(2);
  expect(geometry.top).toBeLessThan(230);
  await expect(card.locator("form")).toHaveCount(1);
}

async function expectRefusal(
  page: Page,
  user: ReturnType<Page["getByLabel"]>,
  password: ReturnType<Page["getByLabel"]>,
) {
  await expect(page.getByRole("alert")).toBeVisible();
  const problem = page.locator("form .action-error");
  const message = (await problem.textContent()) ?? "";
  await expect(problem).toBeVisible();
  await expect(user).toBeFocused();
  await expect(user).toHaveAccessibleDescription(message);
  await expect(password).toHaveAccessibleDescription(message);
  await page.getByRole("button", { name: "Fechar aviso" }).click();
  await expect(page.getByRole("alert")).toHaveCount(0);
  await expect(problem).toBeVisible();
  await user.focus();
  await page.keyboard.press("Tab");
  await expect(password).toBeFocused();
}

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
