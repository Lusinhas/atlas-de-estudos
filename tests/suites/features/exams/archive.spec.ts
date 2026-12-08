import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { apply, board, boardsLayout, onPhone, openBoards } from "./layout";

test.use({ catalog: false });

const names = [
  "Academia das Águas",
  "Centro de Estudos do Litoral",
  "Comissão de Educação e Pesquisa do Vale",
  "Escola dos Ipês",
  "Faculdade do Sertão",
  "Instituto da Serra",
  "Núcleo de Estudos",
  "Universidade do Planalto",
  "SuperintendênciaIntermunicipalDeAvaliaçãoEducacional",
];

test("o arquivo sem instituições oferece só a busca e o ano", async ({
  page,
  site,
}) => {
  await page.goto(new URL("/provas", site.origin).href);
  const bar = page.locator("form[data-filter-bar]");

  await expect(bar.getByRole("button", { name: /^Instituição/ })).toHaveCount(0);
  await expect(page.locator("main").getByRole("status")).toHaveText(
    "Nenhuma prova encontrada para essa seleção.",
  );
  await expect(page.locator("[data-catalog-results] h2")).toHaveText("0 provas");
  if (onPhone(page)) {
    await bar.getByRole("button", { name: /^Filtros/ }).click();
    await expect(page.getByRole("textbox", { name: "Ano" })).toBeVisible();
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
  await db
    .prepare(`INSERT INTO institutions (id, slug, name, short_name, created_at)
      VALUES ('local', 'local', 'BL', 'BL', CURRENT_TIMESTAMP)`)
    .run();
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

test("muitas instituições cabem no menu, com busca e nomes longos", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const insert =
    db.prepare(`INSERT INTO institutions (id, slug, name, short_name, created_at)
    VALUES (?1, ?1, ?2, ?2, CURRENT_TIMESTAMP)`);
  await db.batch(names.map((name, index) => insert.bind(`banca-${index}`, name)));
  await page.goto(new URL("/provas", site.origin).href);

  const boards = await openBoards(page);
  await expect(board(page, boards, names.at(-1) ?? "")).toBeVisible();
  expect(await boardsLayout(boards)).toEqual({
    inside: true,
    tall: true,
    overflow: false,
  });
  if (onPhone(page)) {
    await expect(boards.getByRole("checkbox")).toHaveCount(names.length);
    return;
  }

  const find = page.getByRole("searchbox", { name: "Buscar opção de instituição" });
  await expect(find).toBeFocused();
  await find.fill("serra");
  await expect(boards.getByRole("link")).toHaveText(["Instituto da Serra"]);
  await find.fill("zzz");
  await expect(page.getByText("Nenhuma opção encontrada.")).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(boards).toBeHidden();

  await page.getByRole("link", { name: "Montar simulado" }).click();
  await expect(page).toHaveURL(new URL("/simulados", site.origin).href);
  await expect(page.getByRole("button", { name: "Iniciar simulado" })).toBeVisible();
});
