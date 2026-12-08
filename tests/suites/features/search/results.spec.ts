import { expect, test } from "@playwright/test";

test("a página de busca agrupa os resultados e segue a ordem do teclado", async ({
  page,
}) => {
  await page.goto("/busca?busca=raz%C3%A3o");
  const main = page.getByRole("main");
  await expect(main.getByRole("status")).toHaveText(
    "Mostrando 1 resultado para “razão”.",
  );
  await expect(main.getByRole("searchbox")).toHaveCount(0);
  await expect(main.getByRole("combobox")).toHaveCount(0);

  const group = main.locator("section").filter({
    has: page.getByRole("heading", { name: "Questões", level: 2 }),
  });
  const result = group.getByRole("link", { name: /Qual é a razão entre vinte e dez/ });
  await expect(result).toHaveAttribute("href", /^\/questoes\//);
  await expect(result).toContainText("BL 2026");
  await expect(result).toContainText("Questão 1");
  await expect(result).not.toContainText("·");

  await main.focus();
  await page.keyboard.press("Tab");
  await expect(result).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/questoes\/[^/]+$/);
});

test("o filtro de tipo separa os resultados e conserva o termo", async ({ page }) => {
  await page.goto("/busca?busca=de");
  const main = page.getByRole("main");
  const filters = main.getByRole("form", { name: "Filtrar resultados" });
  await expect(main.getByRole("status")).toHaveText(
    "Mostrando 2 resultados para “de”.",
  );
  await expect(main.getByRole("heading", { name: "Aulas", level: 2 })).toBeVisible();
  await expect(main.getByRole("heading", { name: "Questões", level: 2 })).toBeVisible();

  const kinds = await filters
    .locator(".filters-menu")
    .first()
    .evaluate((menu) =>
      Array.from(menu.querySelectorAll("a"), (link) => ({
        text: link.textContent?.trim(),
        href: link.getAttribute("href"),
      })),
    );
  expect(kinds).toEqual([
    { text: "Todos os tipos", href: "/busca?busca=de" },
    { text: "Aulas1", href: "/busca?busca=de&tipo=aulas" },
    { text: "Questões1", href: "/busca?busca=de&tipo=questoes" },
  ]);
  const clear = filters.getByRole("link", { name: "Limpar filtros" });
  await expect(clear).toHaveCount(0);

  await page.goto("/busca?busca=de&tipo=questoes");
  await expect(main.getByRole("status")).toHaveText("Mostrando 1 resultado para “de”.");
  await expect(main.getByRole("heading", { name: "Aulas", level: 2 })).toHaveCount(0);
  const remove = main.locator('a[aria-label^="Remover filtro Tipo"]').first();
  await expect(remove).toHaveAttribute("href", "/busca?busca=de");
  await expect(clear).toHaveCount(1);
  await expect(clear).toHaveAttribute("href", "/busca?busca=de");
  await expect(main.locator('[data-filter-key="open:tipo"]')).toContainText("Questões");
  await expect(page.locator("#busca-global input[name=busca]")).toHaveValue("de");
});

test("a busca sem resultados oferece atalhos para as seções do acervo", async ({
  page,
}) => {
  await page.goto("/busca?busca=hist%C3%B3ria");
  const main = page.getByRole("main");
  await expect(main.getByRole("status")).toHaveText(
    "Nenhum resultado para “história”. Experimente outro termo.",
  );
  await expect(main.getByRole("form", { name: "Filtrar resultados" })).toHaveCount(0);

  const shortcuts = main.locator("section").filter({
    has: page.getByRole("heading", { name: "Comece por uma seção" }),
  });
  await expect(shortcuts.getByRole("link")).toHaveCount(3);
  for (const [name, href] of [
    [/Biblioteca de aulas/, "/aulas"],
    [/Banco de questões/, "/questoes"],
    [/Oficina de redação/, "/redacoes"],
  ] as const) {
    await expect(shortcuts.getByRole("link", { name })).toHaveAttribute("href", href);
  }
});

test("sem termo, a página leva à busca do topo e mostra os atalhos", async ({
  page,
}) => {
  await page.goto("/busca");
  const main = page.getByRole("main");
  await expect(main.getByRole("status")).toHaveCount(0);
  await expect(
    main.getByRole("heading", { name: "Digite um tema na busca do topo" }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Comece por uma seção" }),
  ).toBeVisible();

  await main.getByRole("button", { name: "Buscar no Atlas" }).click();
  const search = page.getByRole("combobox", { name: "Buscar em todo o Atlas" });
  await expect(search).toBeFocused();
  await expect(search).toBeVisible();
});
