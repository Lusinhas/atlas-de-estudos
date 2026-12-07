import { expect, type Page, test } from "@playwright/test";

const art = '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>';

test("a página de busca agrupa os resultados e segue a ordem do teclado", async ({
  page,
}) => {
  await page.goto("/busca?busca=raz%C3%A3o");
  const main = page.getByRole("main");
  await expect(main.getByRole("status")).toHaveText(
    "Mostrando 1 resultado para “razão”.",
  );

  const group = main.locator("section").filter({
    has: page.getByRole("heading", { name: "Questões", level: 2 }),
  });
  const result = group.getByRole("link", { name: /Qual é a razão entre vinte e dez/ });
  await expect(result).toHaveAttribute("href", /^\/questoes\//);

  await main.getByLabel("Tema ou palavra").focus();
  await page.keyboard.press("Tab");
  await expect(main.getByRole("button", { name: "Buscar no Atlas" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(result).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/questoes\/[^/]+$/);
});

test("a busca sem resultados oferece atalhos para as seções do acervo", async ({
  page,
}) => {
  await page.goto("/busca?busca=hist%C3%B3ria");
  const main = page.getByRole("main");
  await expect(main.getByRole("status")).toHaveText(
    "Nenhum resultado para “história”. Experimente outro termo.",
  );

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

test("a abertura da busca acomoda a ilustração ausente ou disponível", async ({
  page,
}) => {
  let available = false;
  await page.route("**/art/sections/search.png", (route) =>
    available
      ? route.fulfill({ contentType: "image/svg+xml", body: art })
      : route.fulfill({ status: 404, body: "" }),
  );
  await page.setViewportSize({ width: 1024, height: 900 });
  await page.goto("/busca");

  const masthead = page.locator(".search-page .masthead");
  await expect(masthead.locator(".masthead-art")).toHaveCount(0);
  expect(await coverage(page)).toBeCloseTo(1, 2);

  available = true;
  await page.reload();
  await expect(masthead.locator(".masthead-art img")).toBeVisible();
  expect(await coverage(page)).toBeLessThan(0.9);

  await page.setViewportSize({ width: 720, height: 900 });
  await expect(masthead.locator(".masthead-art")).toBeHidden();
  expect(await coverage(page)).toBeCloseTo(1, 2);

  await page.setViewportSize({ width: 721, height: 900 });
  await expect(masthead.locator(".masthead-art img")).toBeVisible();
});

function coverage(page: Page) {
  return page.locator(".search-page .masthead").evaluate((masthead) => {
    const copy = masthead.querySelector(".masthead-copy");
    const total = masthead.getBoundingClientRect().width;

    return copy ? copy.getBoundingClientRect().width / total : 0;
  });
}
