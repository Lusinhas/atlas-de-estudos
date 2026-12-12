import { expect, type Page, test } from "@playwright/test";
import { signIn, signOut, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("cada estudante recupera apenas as próprias anotações no mesmo navegador", async ({
  page,
}) => {
  test.setTimeout(90_000);
  const site = await studentSite(true);
  const first = "Conferir a unidade de comprimento.";
  const second = "Comparar cada escala.";
  await page.context().addInitScript(() => {
    Object.defineProperty(window, "BroadcastChannel", { value: undefined });
  });
  const notebook = await page.context().newPage();

  try {
    await signIn(page, site.origin, site.first);
    await write(page, site.origin, first);
    await check(notebook, site.origin, first, second);
    await signOut(page, site.origin);
    await expect(notebook.locator("html")).not.toHaveAttribute("data-student", /.+/);
    await expect(notebook.getByRole("article").filter({ hasText: first })).toHaveCount(
      0,
    );

    await signIn(page, site.origin, site.second);
    await expect(notebook.locator("html")).toHaveAttribute("data-student", /.+/);
    await write(page, site.origin, second);
    await check(page, site.origin, second, first);
    await signOut(page, site.origin);
    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
    await check(page, site.origin, first, second);
  } finally {
    await notebook.close();
    await closeBrowser(page, site);
  }
});

test("ao voltar pelo histórico, o caderno público recupera a sessão atual", async ({
  page,
}) => {
  const site = await studentSite(false, false);
  const notebook = await page.context().newPage();

  try {
    await notebook.addInitScript(() => {
      Object.defineProperty(window, "BroadcastChannel", { value: undefined });
      window.addEventListener("storage", (event) => event.stopImmediatePropagation());
    });
    await notebook.goto(`${site.origin}/caderno`);
    const profile = notebook.locator("html");
    await expect(profile).not.toHaveAttribute("data-student", /.+/);

    await signIn(page, site.origin, site.first);
    await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
    await expect(profile).not.toHaveAttribute("data-student", /.+/);
    await notebook.evaluate(() => {
      window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true }));
    });
    await expect(profile).toHaveAttribute("data-student", /.+/);
  } finally {
    await notebook.close();
    await closeBrowser(page, site);
  }
});

async function write(page: Page, origin: string, note: string) {
  await expect(page.getByRole("button", { name: "Sair da conta" })).toBeVisible();
  await page.goto(`${origin}/aulas/matematica/unidades`);
  await page.getByRole("button", { name: /^Anotações/ }).click();
  const notes = page.getByRole("dialog", { name: "Minhas anotações" });
  await expect(notes).toBeVisible();
  await notes.getByRole("textbox", { name: "Anotação sobre a aula" }).fill(note);
  await page.getByRole("button", { name: "Salvar anotação", exact: true }).click();
  await expect(
    page.getByRole("status").filter({ hasText: "Anotação salva." }),
  ).toBeVisible();
}

async function check(page: Page, origin: string, visible: string, privateNote: string) {
  await page.goto(`${origin}/caderno`);
  const entries = page.getByRole("article");
  await expect(entries.filter({ hasText: visible })).toBeVisible();
  await expect(entries.filter({ hasText: privateNote })).toHaveCount(0);
}
