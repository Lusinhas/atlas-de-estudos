import { expect, type Page, test } from "@playwright/test";
import { closeBrowser } from "~/platform/hosting";
import { signIn, signOut, studentSite } from "./fixture";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("cada estudante recupera apenas as próprias anotações no mesmo navegador", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const site = await studentSite(true);
  const first = "Conferir a unidade de comprimento.";
  const second = "Comparar cada escala.";

  try {
    await signIn(page, site.origin, site.first);
    await write(page, site.origin, first);
    await signOut(page, site.origin);
    await signIn(page, site.origin, site.second);
    await write(page, site.origin, second);
    await check(page, site.origin, second, first);
    await signOut(page, site.origin);
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
    await check(page, site.origin, first, second);
  } finally {
    await closeBrowser(page, site);
  }
});

async function write(page: Page, origin: string, note: string) {
  await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
  await page.goto(`${origin}/aulas/matematica/unidades`);
  await page.locator("summary").filter({ hasText: "Minhas anotações" }).click();
  await page.getByRole("textbox", { name: "Anotação sobre a aula" }).fill(note);
  await page.getByRole("button", { name: "Salvar anotação", exact: true }).click();
  await expect(page.getByText("Anotação salva.", { exact: true })).toBeVisible();
}

async function check(page: Page, origin: string, visible: string, privateNote: string) {
  await page.goto(`${origin}/caderno`);
  const entries = page.getByRole("article");
  await expect(entries.filter({ hasText: visible })).toBeVisible();
  await expect(entries.filter({ hasText: privateNote })).toHaveCount(0);
}
