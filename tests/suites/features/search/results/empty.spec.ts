import { expect, test } from "@playwright/test";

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

test("ao remover os filtros que ocultam tudo, a busca preserva o termo", async ({
  page,
}) => {
  await page.goto("/busca?busca=de&tipo=redacoes");
  const main = page.getByRole("main");
  await expect(main.getByRole("status")).toHaveText(
    "Nenhum resultado para “de” com os filtros atuais.",
  );
  await main.getByRole("link", { name: "Ver os 2 resultados" }).click();
  await expect(page).toHaveURL(/\/busca\?busca=de$/);
  await expect(main.getByRole("status")).toHaveText(
    "Mostrando 2 resultados para “de”.",
  );
});
