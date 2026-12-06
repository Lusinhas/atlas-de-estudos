import { expect } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe entra na instalação aberta após corrigir suas credenciais", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/admin`);
  await expect(page.getByRole("heading", { name: "Acesso da equipe" })).toBeVisible();
  const description = page.getByText(/Entre com seu usuário editorial/);
  const spacing = await description.evaluate((copy) => {
    const title = copy.previousElementSibling;
    const label = copy.parentElement?.querySelector("label");
    if (!title || !label) {
      throw new Error("A descrição deve ligar o título ao primeiro campo.");
    }

    const bounds = copy.getBoundingClientRect();
    const line = Number.parseFloat(getComputedStyle(copy).lineHeight);

    return [
      (bounds.top - title.getBoundingClientRect().bottom) / line,
      (label.getBoundingClientRect().top - bounds.bottom) / line,
    ];
  });
  expect(Math.min(...spacing)).toBeGreaterThan(0);
  expect(spacing[0]).toBeLessThan(0.4);
  expect(spacing[1]).toBeLessThan(0.8);

  const navigation = page.getByRole("navigation", { name: "Caminho da página" });
  await expect(navigation.getByRole("link", { name: "Início" })).toHaveAttribute(
    "href",
    "/",
  );
  const heading = page.getByRole("heading", { name: "Acesso da equipe" });
  const geometry = await heading.evaluate((title) => {
    const crumb = title.closest("main")?.querySelector("nav");
    const card = title.closest("section");
    if (!crumb || !card) {
      throw new Error("O caminho e o formulário devem aparecer juntos.");
    }

    const titleBox = title.getBoundingClientRect();
    const crumbBox = crumb.getBoundingClientRect();
    const cardBox = card.getBoundingClientRect();
    return {
      lines: titleBox.height / Number.parseFloat(getComputedStyle(title).lineHeight),
      separation: cardBox.top - crumbBox.bottom,
      alignment: Math.abs(crumbBox.left - cardBox.left),
    };
  });
  expect(geometry.lines).toBeCloseTo(1);
  expect(geometry.separation).toBeGreaterThan(0);
  expect(geometry.separation).toBeLessThan(24);
  expect(geometry.alignment).toBeLessThan(1);
  const password = page.getByLabel("Senha", { exact: true });
  await page.getByLabel("Usuário", { exact: true }).fill(editor);
  await password.fill(crypto.randomUUID());
  const submit = page.getByRole("button", { name: "Entrar na administração" });
  const refused = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/admin/login",
  );
  await submit.click();
  expect((await refused).status()).toBe(401);
  await expect(page.getByRole("alert")).toBeVisible();

  await password.fill(site.password);
  await submit.click();
  await expect(page.getByRole("list", { name: "Coleções editoriais" })).toBeVisible();
  await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);
  const account = page.locator("summary").filter({ hasText: "Conta editorial" });
  await account.click();
  await expect(page.getByLabel("Senha atual", { exact: true })).toBeVisible();
  await expect(page.getByLabel("Nova senha", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: "Contas e acesso" })).toHaveAttribute(
    "href",
    "/admin/estudantes",
  );
  await account.click();
});

test("a equipe busca uma aula, registra uma instituição e confere a auditoria", async ({
  page,
  site,
}) => {
  const session = await page.request.post(`${site.origin}/api/admin/login`, {
    headers: { Origin: site.origin },
    data: { username: editor, password: site.password },
  });
  expect(session.ok()).toBe(true);
  await page.goto(`${site.origin}/admin`);

  const collections = page.getByRole("list", { name: "Coleções editoriais" });
  await collections.getByRole("link", { name: /^Aulas/ }).click();
  await page.getByLabel("Procurar registro").fill("Unidades do desenho");
  await page.getByRole("button", { name: "Pesquisar registros" }).click();
  await expect(page.getByLabel("Procurar registro")).toHaveValue("Unidades do desenho");
  const records = page.getByRole("list", { name: "Registros editoriais" });
  const lesson = records.getByRole("link");
  await expect(lesson).toHaveCount(1);
  await expect(
    lesson.getByRole("heading", { name: "Unidades do desenho" }),
  ).toBeVisible();
  await expect(lesson).toContainText("Matemática");
  await expect(lesson).toContainText("Medidas e escalas");
  const navigationTabs = page.getByRole("navigation", {
    name: "Áreas administrativas",
  });
  await navigationTabs.getByRole("link", { name: "Instituições" }).click();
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
  await navigationTabs.getByRole("link", { name: "Auditoria" }).click();
  const history = page.getByRole("list", { name: "Alterações registradas" });
  const creation = history
    .getByRole("listitem")
    .filter({ has: page.getByText("Criação", { exact: true }) });
  await expect(creation.getByText("Instituição", { exact: true })).toBeVisible();
  const login = history
    .getByRole("listitem")
    .filter({ has: page.getByText("Entrada", { exact: true }) });
  await expect(login.getByText("Sessão", { exact: true })).toBeVisible();
  await page.getByLabel("Procurar registro").fill("Criação");
  await page.getByRole("button", { name: "Pesquisar registros" }).click();
  await expect(history.getByRole("listitem")).toHaveCount(1);
  await expect(creation.getByText("Instituição", { exact: true })).toBeVisible();
});
