import { expect } from "@playwright/test";
import { addBoard, onPhone } from "~/features/exams/boards/layout";
import { test } from "~/platform/hosting/site";
import { chooseOrder, filterBar, option } from "./sort";

test.use({ catalog: false, reducedMotion: "reduce" });

test("o arquivo conta todas as provas e ordena do ano mais antigo pelo fim da barra", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const rows = page
    .getByRole("list", { name: "Cadernos de prova" })
    .getByRole("listitem");
  await addBoard(db, "serra", "Serra", 2024);
  await addBoard(db, "litoral", "Litoral", 2025);
  await addBoard(db, "vale", "Vale", 2026);

  await page.goto(new URL("/provas?anos=2026", site.origin).href);
  await expect(rows).toHaveText([/Vale 2026/]);
  await expect(await option(page, "Ano", /^20(24|25|26)\s*1$/)).toHaveCount(3);

  await page.goto(new URL("/provas", site.origin).href);
  await expect(rows).toHaveText([/Vale 2026/, /Litoral 2025/, /Serra 2024/]);
  await chooseOrder(page, "Mais antigas");
  await expect(page).toHaveURL((url) => url.searchParams.get("ordem") === "antigas");
  await expect(rows).toHaveText([/Serra 2024/, /Litoral 2025/, /Vale 2026/]);

  const bar = filterBar(page);
  if (onPhone(page)) {
    await expect(
      bar.getByRole("button", { name: "Filtros", exact: true }),
    ).toBeVisible();
    return;
  }

  const sort = bar.getByRole("button", { name: "Ordenar: Mais antigas" });
  const year = await bar.getByRole("button", { name: /^Ano/ }).boundingBox();
  expect((await sort.boundingBox())?.x).toBeGreaterThan(year?.x ?? Infinity);
  await expect(bar.getByRole("link", { name: "Limpar filtros" })).toBeHidden();
});
