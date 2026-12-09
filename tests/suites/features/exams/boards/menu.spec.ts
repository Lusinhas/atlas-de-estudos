import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { addBoard, board, boardsLayout, onPhone, openBoards } from "./layout";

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
