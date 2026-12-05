import { expect, type Locator, type Page, test } from "@playwright/test";

const fractions = "/aulas/matematica/fracoes-como-medida-e-reparticao";
const stage = "matematica-porcentagens-potencias-e-notacao-cientifica";

test.beforeEach(async ({ context }) => {
  await context.route("**/*", (route) =>
    ["GET", "HEAD"].includes(route.request().method())
      ? route.continue()
      : route.abort("blockedbyclient"),
  );
});

test("compara o cabeçalho, a capa e as ações da página inicial", async ({ page }) => {
  await openPage(page, "/");
  await expect(
    page.getByRole("heading", { name: /Seu mundo de estudos/ }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Explorar aulas" }).first(),
  ).toBeVisible();
  await expectImage(page.locator(".hero .poster img").first());
  await expect(page).toHaveScreenshot("inicio.png");
});

test("compara a biblioteca e a aplicação do filtro de área", async ({ page }) => {
  await openPage(page, "/aulas?busca=fracoes&curso=matematica&pagina=2");
  await expect(
    page.getByRole("heading", { name: "Biblioteca de aulas" }),
  ).toBeVisible();
  const area = page
    .getByRole("navigation", { name: "Filtrar aulas por área" })
    .getByRole("link", { name: "Matemática", exact: true });

  await area.click();
  await expect(page).toHaveURL(
    /\/aulas\?busca=fracoes&curso=matematica&area=matematica$/,
  );
  await expect(area).toHaveAttribute("aria-current", "true");
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
  await expect(page).toHaveScreenshot("biblioteca-filtro.png");
});

test("compara a capa de Matemática e o currículo recolhível", async ({ page }) => {
  await openPage(page, "/aulas/matematica");
  await expect(page.getByRole("link", { name: "Começar a leitura" })).toHaveAttribute(
    "href",
    fractions,
  );
  await expectImage(page.locator(".mastArt img").first());
  await expect(page).toHaveScreenshot("matematica.png");

  await openPage(page, `/aulas/matematica?etapa=${stage}#etapa-${stage}`);
  const selected = page.locator(`#etapa-${stage}`);
  await expect(selected).toHaveJSProperty("open", true);
  const first = page.locator("details[id^='etapa-']").first();
  await expect(first).toHaveJSProperty("open", false);
  await first.locator("summary").click();
  await expect(first).toHaveJSProperty("open", true);
  await expect(first).not.toHaveAttribute("data-folding", /./);
  await page.mouse.move(0, 0);
  await first.evaluate((element) => {
    const top = Math.round(element.getBoundingClientRect().top + window.scrollY) - 160;
    window.scrollTo({ top, behavior: "instant" });
  });
  await expect(page).toHaveScreenshot("etapa-expandida.png");
});

test("compara a teoria de Frações e a navegação para exemplos", async ({ page }) => {
  await openPage(page, fractions);
  await expect(
    page.getByRole("heading", { name: "Frações como medida e repartição" }),
  ).toBeVisible();
  const reader = page.locator(".lessonPage");
  await expect(reader).toHaveAttribute("data-view", "teoria");
  await expect(page).toHaveScreenshot("fracoes-teoria.png");

  await page.getByRole("link", { name: "Exemplos resolvidos", exact: true }).click();
  await expect(page).toHaveURL(/\?modo=exemplos$/);
  await expect(reader).toHaveAttribute("data-view", "exemplos");
  await expect(page).toHaveScreenshot("fracoes-exemplos.png");
});

async function openPage(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.ok(), `A rota ${path} deve carregar`).toBe(true);
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
}

async function expectImage(image: Locator) {
  await expect
    .poll(() => image.evaluate((element: HTMLImageElement) => element.naturalWidth))
    .toBeGreaterThan(0);
}
