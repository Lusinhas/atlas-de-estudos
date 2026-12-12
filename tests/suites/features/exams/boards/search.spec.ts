import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { addBoard, apply, board, onPhone, openBoards } from "./layout";

test.use({ catalog: false });

test("o arquivo sem provas oferece só a busca", async ({ page, site }) => {
  await page.goto(new URL("/provas", site.origin).href);
  const bar = page.locator("form[data-filter-bar]");

  await expect(
    bar.getByRole("button", { name: /^(Instituição|Ano|Fase)/ }),
  ).toHaveCount(0);
  await expect(
    page.locator("main").getByRole("heading", { name: "Nenhuma prova publicada" }),
  ).toBeVisible();
  await expect(page.locator("main").getByRole("status")).toHaveText(
    "Os cadernos aparecem aqui assim que forem publicados.",
  );
  await expect(page.locator("[data-catalog-results] h2")).toHaveText("0 provas");
  if (onPhone(page)) {
    await expect(bar.getByRole("button", { name: /^Filtros/ })).toHaveCount(0);
    return;
  }

  const clear = bar.getByRole("link", { name: "Limpar filtros" });
  await expect(clear).toBeHidden();
  await bar.getByRole("searchbox", { name: "Pesquisar" }).fill("Fuvest");
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(clear).toBeHidden();
});

test("a instituição escolhida conserva a busca digitada e o ano", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await addBoard(db, "local", "BL", 2025);
  const archive = new URL("/provas?anos=2025&busca=vestibular&pagina=2", site.origin);
  await page.goto(archive.href);
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("  prova nova  ");

  const boards = await openBoards(page);
  const local = board(page, boards, "BL");
  await local.click();
  await apply(page);

  await expect(page).toHaveURL(/instituicoes=local/);
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
    anos: "2025",
    busca: "prova nova",
    instituicoes: "local",
  });
  const filter = onPhone(page) ? /^Filtros \(2\)/ : /^Instituição: BL/;
  await expect(page.getByRole("button", { name: filter })).toBeVisible();
  if (onPhone(page)) {
    return;
  }

  await openBoards(page);
  await page.getByRole("link", { name: "Todas", exact: true }).click();
  await expect(page).toHaveURL((url) => !url.searchParams.has("instituicoes"));
  expect(Object.fromEntries(new URL(page.url()).searchParams)).toEqual({
    anos: "2025",
    busca: "prova nova",
  });
});
