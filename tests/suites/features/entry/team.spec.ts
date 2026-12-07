import { expect } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a equipe entra na instalação aberta após corrigir suas credenciais", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}/admin`);
  const heading = page.getByRole("heading", { name: "Acesso da equipe" });
  await expect(heading).toBeVisible();
  await expect(page.getByText(/Entre para revisar e publicar/)).toBeVisible();

  const navigation = page.getByRole("navigation", { name: "Caminho da página" });
  await expect(navigation.getByRole("link", { name: "Início" })).toHaveAttribute(
    "href",
    "/",
  );
  const geometry = await heading.evaluate((title) => {
    const banner = title.closest("header");
    const form = banner?.nextElementSibling;
    const crumb = banner?.previousElementSibling;
    if (!banner || form?.tagName !== "FORM" || crumb?.tagName !== "NAV") {
      throw new Error("A tela deve reunir o caminho, a faixa e o formulário.");
    }

    const titleBox = title.getBoundingClientRect();
    const crumbBox = crumb.getBoundingClientRect();
    const bannerBox = banner.getBoundingClientRect();
    const formBox = form.getBoundingClientRect();
    return {
      lines: titleBox.height / Number.parseFloat(getComputedStyle(title).lineHeight),
      navigationGap: bannerBox.top - crumbBox.bottom,
      formGap: formBox.top - bannerBox.bottom,
      alignment:
        Math.abs(crumbBox.left - bannerBox.left) +
        Math.abs(formBox.left - bannerBox.left),
      formWidth: formBox.width,
      bannerWidth: bannerBox.width,
    };
  });
  expect(geometry.lines).toBeCloseTo(1);
  expect(geometry.navigationGap).toBeGreaterThan(0);
  expect(geometry.navigationGap).toBeLessThan(24);
  expect(geometry.formGap).toBeGreaterThanOrEqual(24);
  expect(geometry.formGap).toBeLessThan(34);
  expect(geometry.alignment).toBeLessThan(1);
  const measure = Math.min(geometry.bannerWidth, 448);
  expect(Math.abs(geometry.formWidth - measure)).toBeLessThan(1);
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
  await expect(
    navigationTabs.getByRole("link", { name: "Instituições" }),
  ).toHaveAttribute("aria-current", "page");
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
  const history = page.getByRole("table", { name: "Alterações registradas" });
  const changes = history.getByRole("row").filter({ has: page.getByRole("cell") });
  const creation = changes.filter({ has: page.getByText("Criação", { exact: true }) });
  await expect(creation.getByText("Instituição", { exact: true })).toBeVisible();
  const login = changes.filter({ has: page.getByText("Entrada", { exact: true }) });
  await expect(login.getByText("Sessão", { exact: true })).toBeVisible();
  await page.getByLabel("Procurar registro").fill("Criação");
  await page.getByRole("button", { name: "Pesquisar registros" }).click();
  await expect(changes).toHaveCount(1);
  await expect(creation.getByText("Instituição", { exact: true })).toBeVisible();
});

test("a exclusão de um registro pede confirmação e pode ser cancelada", async ({
  page,
  site,
}) => {
  const headers = { Origin: site.origin };
  const session = await page.request.post(`${site.origin}/api/admin/login`, {
    headers,
    data: { username: editor, password: site.password },
  });
  expect(session.ok()).toBe(true);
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
  const records = page.getByRole("list", { name: "Instituições" });
  await expect(records.getByRole("link")).toHaveCount(1);
  await expect(records).not.toContainText("Instituto descartável");
});
