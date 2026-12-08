import { expect, type Page, test } from "@playwright/test";
import { learner, signIn, signOut } from "~/features/identity/fixture";
import { enter, notebookSite, type Site, student } from "./site";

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
      page.getByRole("heading", { level: 2, name: "Entre para usar seu caderno" }),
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

test("a aba com a conta anterior recarrega sem levar registros à conta que entrou depois", async ({
  browser,
}) => {
  const site = await notebookSite();
  const context = await browser.newContext();

  try {
    const [ana, bia] = [await student(site), await student(site)];
    const stale = await context.newPage();
    const sockets: string[] = [];
    stale.on("websocket", (socket) => sockets.push(socket.url()));
    await enter(context, site, ana.token);
    await stale.goto(`${site.origin}/caderno`);
    await expect(stale.locator("[data-sync-status]")).toHaveText(
      "Sincronizado em tempo real",
    );

    await context.setOffline(true);
    await write(stale, "Escrita na conta da Ana.");
    await expect(stale.locator(".nb-sync")).toHaveText(
      "Sem conexão — as mudanças serão enviadas depois",
    );
    await enter(context, site, bia.token);
    await context.setOffline(false);

    await expect(stale.locator("html")).toHaveAttribute("data-student", bia.id);
    await expect(stale.locator("[data-sync-status]")).toHaveText(
      "Sincronizado em tempo real",
    );
    await expect(stale.getByText("Escrita na conta da Ana.")).toHaveCount(0);
    expect(sockets[0]).toContain(`student=${ana.id}`);
    expect(sockets.at(-1)).toContain(`student=${bia.id}`);
    expect(await records(site, bia.id)).toBe(0);
    expect(await records(site, ana.id)).toBe(0);
  } finally {
    await context.close();
    await site.close();
  }
});

async function write(page: Page, text: string) {
  await page.getByRole("button", { name: "Nova anotação" }).click();
  await page.getByRole("textbox", { name: "Título", exact: true }).fill("Aba antiga");
  await page.getByRole("textbox", { name: "Anotação", exact: true }).fill(text);
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByRole("article").filter({ hasText: text })).toBeVisible();
}

async function records(site: Site, owner: string) {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const row = await db
    .prepare("SELECT COUNT(*) AS total FROM student_notebook WHERE student_id = ?")
    .bind(owner)
    .first<{ total: number }>();

  return row?.total ?? 0;
}
