import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { addBoard, apply, board, boardsLayout, onPhone, openBoards } from "./layout";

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

test("muitas instituições cabem no menu, com busca e nomes longos", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  for (const [index, name] of names.entries()) {
    const phase = index % 2 ? "2ª fase" : "1ª fase";
    await addBoard(db, `banca-${index}`, name, 2018 + index, phase);
  }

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
  await expect(boards.getByRole("link")).toHaveText([/^Instituto da Serra/]);
  await find.fill("zzz");
  await expect(
    boards.locator("..").getByText("Nenhuma opção encontrada."),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.keyboard.press("Escape");
  await expect(boards).toBeHidden();

  const bar = page.locator("form[data-filter-bar]");
  await bar.getByRole("button", { name: /^Ano/ }).click();
  const years = bar.getByRole("list", { name: "Ano" }).getByRole("link");
  await expect(years.nth(1)).toHaveText(/^2026/);
  await expect(years.last()).toHaveText(/^2018/);
  await page.keyboard.press("Escape");
  await bar.getByRole("button", { name: /^Fase/ }).click();
  await expect(bar.getByRole("list", { name: "Fase" }).getByRole("link")).toHaveText([
    /^Todas/,
    /^1ª fase/,
    /^2ª fase/,
  ]);
  await page.keyboard.press("Escape");

  await page.getByRole("link", { name: "Montar simulado" }).click();
  await expect(page).toHaveURL(new URL("/simulados", site.origin).href);
  await expect(page.getByRole("button", { name: "Iniciar simulado" })).toBeVisible();
});
