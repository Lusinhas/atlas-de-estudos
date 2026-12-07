import { expect, type Locator, type Page } from "@playwright/test";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

const inverted = { background: true, ink: true, blend: "normal" };

async function enter(page: Page, site: { origin: string; password: string }) {
  const session = await page.request.post(`${site.origin}/api/admin/login`, {
    headers: { Origin: site.origin },
    data: { username: editor, password: site.password },
  });
  expect(session.ok()).toBe(true);
}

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
  const user = page.getByLabel("Usuário", { exact: true });
  const password = page.getByLabel("Senha", { exact: true });
  await user.fill(editor);
  await password.fill(crypto.randomUUID());
  const submit = page.getByRole("button", { name: "Entrar na administração" });
  const attempts = await holdLogin(page);
  await submit.press("Enter");
  const pending = page.getByRole("button", { name: "Aguarde…" });
  await expect(pending).toBeFocused();
  await expect(pending).toHaveAttribute("aria-disabled", "true");
  await page.keyboard.press("Enter");
  const refused = attempts.release();
  expect((await refused).status()).toBe(401);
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
  expect(attempts.count()).toBe(1);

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
  await enter(page, site);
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
  await enter(page, site);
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

test("a seleção das áreas desliza antes da troca de página e não se repete", async ({
  page,
  site,
}) => {
  await enter(page, site);
  await page.goto(`${site.origin}/admin/aulas`);
  const areas = page.getByRole("navigation", { name: "Áreas administrativas" });
  const rail = areas.locator("[data-painted]");
  const target = areas.getByRole("link", { name: "Questões" });
  await expect(rail).toHaveCount(1);
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await expect(rail).toHaveCount(1);
  await expect(rail).not.toHaveAttribute("data-moving");
  await expect(target).toHaveCSS("--tab-clip", /^inset\(0px 0px 0px 0px /);
  expect(await departure(page)).toEqual({
    moving: true,
    clip: expect.stringMatching(/^inset\(0px 0px 0px 0px /),
  });
  expect(await inversion(target.locator(".editor-nav-mark"))).toEqual(inverted);
});

test("com movimento reduzido, a seleção das áreas muda sem deslizar", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await enter(page, site);
  await page.goto(`${site.origin}/admin/aulas`, { waitUntil: "networkidle" });
  const areas = page.getByRole("navigation", { name: "Áreas administrativas" });
  const target = areas.getByRole("link", { name: "Questões" });
  await target.evaluate(recordDeparture);

  await target.click();
  await expect(target).toHaveAttribute("aria-current", "page");
  await page.waitForLoadState("networkidle");
  await expect(areas.locator("[data-painted], [data-moving]")).toHaveCount(0);
  expect(await departure(page)).toEqual({ moving: false, clip: "" });
  const mark = target.locator(".editor-nav-mark");
  await expect(areas.locator(".editor-nav-mark:visible")).toHaveCount(1);
  await expect(mark).toHaveCSS("clip-path", "none");
  expect(await inversion(mark)).toEqual(inverted);
});

test("as políticas de acesso reúnem a caixa e o texto em um alvo completo", async ({
  page,
  site,
  hasTouch,
}) => {
  await enter(page, site);
  await page.goto(`${site.origin}/admin/estudantes`);
  const policies = page.getByRole("region", { name: "Acesso à plataforma" });
  const boxes = policies.getByRole("checkbox");
  await expect(boxes).toHaveCount(3);
  const minimum = (page.viewportSize()?.width ?? 1440) <= 720 ? 44 : 40;

  for (const box of await boxes.all()) {
    const target = await box.evaluate((input: HTMLInputElement) => {
      const label = input.labels?.[0];
      return {
        wraps: Boolean(label?.contains(input)),
        height: label?.getBoundingClientRect().height ?? 0,
      };
    });
    expect(target.wraps).toBe(true);
    expect(target.height).toBeGreaterThanOrEqual(minimum);
  }

  const name = "Permitir que estudantes criem contas";
  const text = policies.getByText(name, { exact: true });
  await (hasTouch ? text.tap() : text.click());
  await expect(policies.getByRole("checkbox", { name })).toBeChecked();
});

async function holdLogin(page: Page) {
  const path = "/api/admin/login";
  let count = 0;
  let open = () => {};
  const held = new Promise<void>((resolve) => {
    open = resolve;
  });
  page.on("request", (request) => {
    count += Number(new URL(request.url()).pathname === path);
  });
  await page.route(
    `**${path}`,
    async (route) => {
      await held;
      await route.continue();
    },
    { times: 1 },
  );

  return {
    count: () => count,
    release() {
      const response = page.waitForResponse(
        (res) => new URL(res.url()).pathname === path,
      );
      open();

      return response;
    },
  };
}

function recordDeparture(link: HTMLElement) {
  window.navigation.addEventListener(
    "navigate",
    () => {
      const moving = Boolean(link.parentElement?.hasAttribute("data-moving"));
      const clip = link.style.getPropertyValue("--tab-clip");
      sessionStorage.setItem("test:departure", JSON.stringify({ moving, clip }));
    },
    { once: true },
  );
}

async function departure(page: Page) {
  const stored = await page.evaluate(() => sessionStorage.getItem("test:departure"));
  return JSON.parse(stored ?? "null");
}

function inversion(mark: Locator) {
  return mark.evaluate((node) => {
    const probe = document.createElement("span");
    probe.style.background = "var(--select)";
    probe.style.color = "var(--select-ink)";
    node.append(probe);
    const expected = getComputedStyle(probe);
    const actual = getComputedStyle(node);
    const result = {
      background: actual.backgroundColor === expected.backgroundColor,
      ink: actual.color === expected.color,
      blend: actual.mixBlendMode,
    };
    probe.remove();

    return result;
  });
}
