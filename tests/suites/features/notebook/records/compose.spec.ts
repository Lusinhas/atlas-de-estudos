import { expect, test } from "@playwright/test";
import {
  enter,
  notebookSite,
  type Site,
  student,
} from "~/features/notebook/account/site";

test.describe.configure({ mode: "serial", timeout: 90_000 });

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

test.beforeEach(async ({ context }) => {
  const { token } = await student(site);
  await enter(context, site, token);
});

test("a anotação livre abre no caderno, salva e devolve o foco ao botão", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto(`${site.origin}/caderno`);

  const toggle = page.getByRole("button", { name: "Nova anotação" });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");

  const title = page.getByRole("textbox", { name: "Título", exact: true });
  await expect(title).toBeFocused();
  await title.fill("Plano da semana");
  await page
    .getByRole("textbox", { name: "Anotação", exact: true })
    .fill("Revisar as escalas na sexta.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();

  await expect(page.locator(".toast-card")).toContainText("Anotação salva.");
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(title).toHaveCount(0);
  await expect(
    page.getByRole("article").filter({ hasText: "Revisar as escalas na sexta." }),
  ).toContainText("Plano da semana");
});

test("a nova anotação desdobra na lista e a folha pautada acompanha o texto", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/caderno`);
  await page.getByRole("button", { name: "Nova anotação" }).click();
  await page.getByRole("textbox", { name: "Título", exact: true }).fill("Primeira");
  await page.getByRole("textbox", { name: "Anotação", exact: true }).fill("Um.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByRole("article")).toHaveCount(1);

  await page.getByRole("button", { name: "Nova anotação" }).click();
  const sheet = page.getByRole("textbox", { name: "Anotação", exact: true });
  const ruled = await sheet.evaluate((field) => {
    const style = getComputedStyle(field);
    return { line: style.lineHeight, image: style.backgroundImage };
  });
  expect(ruled.line).toBe("28px");
  expect(ruled.image).toContain("linear-gradient");

  await page.getByRole("textbox", { name: "Título", exact: true }).fill("Segunda");
  await sheet.fill("Dois.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();

  const added = page.getByRole("article").filter({ hasText: "Dois." });
  await expect(added).toHaveCSS("transition-property", /grid-template-rows/u);
  await expect(page.getByRole("article")).toHaveCount(2);
});

test("cancelar a anotação recolhe o painel sem gravar nada", async ({ page }) => {
  await page.goto(`${site.origin}/caderno`);

  const toggle = page.getByRole("button", { name: "Nova anotação" });
  await toggle.click();
  await page.getByRole("textbox", { name: "Título", exact: true }).fill("Rascunho");
  await page.getByRole("button", { name: "Cancelar" }).click();

  await expect(toggle).toBeFocused();
  await expect(page.locator("#nb-compose")).toHaveAttribute("inert", "");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
});
