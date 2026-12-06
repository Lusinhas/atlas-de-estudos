import { expect } from "@playwright/test";
import { test } from "~/platform/hosting/site";
import { compareBoardSnapshot, panelLayout } from "./layout";

test.use({ catalog: false });

test("o arquivo acomoda zero, uma ou muitas instituições e preserva os filtros", async ({
  page,
  site,
}) => {
  const archive = new URL("/provas", site.origin);
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const insert = db.prepare(`
      INSERT INTO institutions (id, slug, name, short_name, created_at)
      VALUES (?1, ?1, ?2, ?2, CURRENT_TIMESTAMP)
    `);
  await page.goto(archive.href);

  const panel = page
    .locator("form")
    .getByRole("group", { name: "Filtrar por instituição", exact: true });
  await expect(panel).toContainText("Nenhuma instituição no acervo");
  await expect(page.locator("main").getByRole("status")).toHaveText(
    "Nenhum caderno encontrado para essa seleção.",
  );
  await expect(panel.getByRole("link")).toHaveCount(0);
  const none = await panelLayout(panel);
  await compareBoardSnapshot(panel, "instituicoes-nenhuma.png");
  const clear = page.getByRole("link", { name: "Limpar filtros" });
  await expect(clear).toBeHidden();
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("Fuvest");
  await expect(clear).toBeVisible();
  await clear.click();
  await expect(clear).toBeHidden();

  await insert.bind("local", "BL").run();
  archive.search = "anos=2025&busca=vestibular&pagina=2";
  await page.goto(archive.href);

  const choices = panel.getByRole("checkbox");
  await expect(choices).toHaveCount(1);
  const all = panel.getByRole("link", { name: "Todas", exact: true });
  await expect(all).toHaveAttribute("aria-current", "true");
  const single = await panelLayout(panel);
  await compareBoardSnapshot(panel, "instituicoes-uma.png");
  expect(single.rows).toBe(1);
  expect(single.usedWidth).toBeLessThan(single.width / 2);
  expect(single.width).toBeLessThan(single.viewport);

  const local = panel.getByRole("checkbox", { name: "BL", exact: true });
  await page.getByRole("searchbox", { name: "Pesquisar" }).fill("  prova nova  ");
  await local.focus();
  await local.press("Space");
  await expect(local).toBeChecked();
  await expect(page).toHaveURL(/instituicoes=local/);
  const filters = new URL(page.url()).searchParams;
  expect(Object.fromEntries(filters)).toEqual({
    anos: "2025",
    busca: "prova nova",
    instituicoes: "local",
  });
  await page.getByRole("textbox", { name: "Ano" }).clear();
  await all.click();
  await expect(all).toHaveAttribute("aria-current", "true");
  await expect(local).not.toBeChecked();
  await expect(page).toHaveURL(/\?busca=prova\+nova$/);
  expect(new URL(page.url()).search).toBe("?busca=prova+nova");

  const longName = "SuperintendênciaIntermunicipalDeAvaliaçãoEducacional";
  const names = [
    "Academia das Águas",
    "Centro de Estudos do Litoral",
    "Comissão de Educação e Pesquisa do Vale",
    "Escola dos Ipês",
    "Instituto da Serra",
    "Núcleo de Estudos",
    longName,
  ];
  await db.batch(names.map((name, index) => insert.bind(`banca-${index}`, name)));
  await page.reload();
  await expect(choices).toHaveCount(8);
  await expect(panel.getByRole("checkbox", { name: longName })).toBeVisible();
  const many = await panelLayout(panel);
  await compareBoardSnapshot(panel, "instituicoes-muitas.png");
  expect(many.usedWidth).toBeGreaterThan(single.usedWidth);
  expect(many.rows).toBeGreaterThan(1);
  expect(single.titleAligned && many.titleAligned).toBe(true);
  expect(many.height).toBeGreaterThan(single.height);
  expect(many.contained && single.contained).toBe(true);
  expect([none.overflow, single.overflow, many.overflow]).toEqual([
    false,
    false,
    false,
  ]);

  const banner = page.locator("header").filter({
    has: page.getByRole("heading", { name: "Arquivo de provas" }),
  });
  const simulations = banner.getByRole("link", { name: "Explorar simulados" });
  await expect(simulations).toBeInViewport();
  await simulations.click();
  await expect(page).toHaveURL(new URL("/simulados", site.origin).href);
  await expect(page.getByRole("button", { name: "Iniciar simulado" })).toBeVisible();
});
