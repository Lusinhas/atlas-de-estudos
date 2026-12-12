import { expect, type Page, test } from "@playwright/test";
import { notebookSite, type Site } from "~/features/notebook/account/site";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 90_000 });

let site: Site;

test.beforeAll(async () => {
  site = await notebookSite();
});

test.afterAll(() => site?.close());

test.beforeEach(async ({ context }) => {
  const { token } = await student(site);
  await admit(context, site, token);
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
  expect(await toastTones(page)).toEqual({ mark: "neutral", bar: "neutral" });
  await expect(toggle).toBeFocused();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(title).toHaveCount(0);
  await expect(
    page.getByRole("article").filter({ hasText: "Revisar as escalas na sexta." }),
  ).toContainText("Plano da semana");
});

test("a nova anotação desdobra na lista e a pauta acompanha o texto", async ({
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
  await expect(sheet).toHaveCSS("background-image", /repeating-linear-gradient/u);
  await expect(sheet).toHaveCSS("background-attachment", /^local(, local)*$/u);
  await sheet.fill("Revisar escalas.\n".repeat(12));
  await sheet.press("Control+End");
  await expect
    .poll(() => sheet.evaluate((field) => field.scrollTop))
    .toBeGreaterThan(0);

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
  await expect(
    page.getByRole("heading", { name: "Nenhum registro no caderno" }),
  ).toBeVisible();
});

function toastTones(page: Page) {
  return page.locator(".toast-card").evaluate((card) => {
    const probe = document.createElement("span");
    const resolve = (token: string) => {
      probe.style.color = `var(${token})`;
      return getComputedStyle(probe).color;
    };

    card.append(probe);
    const soft = resolve("--text-soft");
    const line = resolve("--line-strong");
    probe.remove();

    const mark = getComputedStyle(card.querySelector(".toast-mark") as Element).color;
    const bar = getComputedStyle(card, "::after").backgroundColor;

    return {
      mark: mark === soft ? "neutral" : mark,
      bar: bar === line ? "neutral" : bar,
    };
  });
}
