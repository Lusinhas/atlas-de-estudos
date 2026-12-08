import { expect, test } from "@playwright/test";
import { learner, signIn, signOut } from "~/features/identity/fixture";
import { notebookSite } from "./site";

test.describe.configure({ timeout: 90_000 });

test("com a exigência de conta, o caderno pede a entrada e volta para ele", async ({
  page,
}) => {
  const site = await notebookSite(true);

  try {
    await page.goto(`${site.origin}/caderno/erros`);

    const target = new URL(page.url());
    expect(target.pathname).toBe("/");
    expect(target.searchParams.get("acesso")).toBe("entrar");
    expect(target.searchParams.get("next")).toBe("/caderno/erros");
  } finally {
    await site.close();
  }
});

test("sair da conta esconde o caderno e entrar de novo o devolve", async ({ page }) => {
  const site = await notebookSite();

  try {
    const user = await learner(site);
    await signIn(page, site.origin, user);
    await page.getByRole("button", { name: "Sair da conta" }).waitFor();
    await page.goto(`${site.origin}/caderno`);
    await page.getByRole("button", { name: "Nova anotação" }).click();
    await page.getByRole("textbox", { name: "Título", exact: true }).fill("Revisar");
    await page.getByRole("textbox", { name: "Anotação", exact: true }).fill("Escalas.");
    await page.getByRole("button", { name: "Salvar anotação" }).click();
    await expect(
      page.getByRole("article").filter({ hasText: "Escalas." }),
    ).toBeVisible();

    await signOut(page, site.origin);
    await page.goto(`${site.origin}/caderno`);
    await expect(
      page.getByRole("heading", { level: 1, name: "Entre para usar seu caderno" }),
    ).toBeVisible();
    await expect(page.getByRole("article")).toHaveCount(0);

    await signIn(page, site.origin, user);
    await page.getByRole("button", { name: "Sair da conta" }).waitFor();
    await page.goto(`${site.origin}/caderno`);
    await expect(
      page.getByRole("article").filter({ hasText: "Escalas." }),
    ).toBeVisible();
  } finally {
    await site.close();
  }
});
