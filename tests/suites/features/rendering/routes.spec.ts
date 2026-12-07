import { expect, test } from "@playwright/test";
import { render, watch } from "./page";
import { content, routes } from "./routes";

test.describe.configure({ mode: "parallel" });
test.use({ screenshot: "only-on-failure", reducedMotion: "reduce" });

test("a falha da ilustração conserva as dimensões do título do caderno", async ({
  page,
}, { project }) => {
  await page.route("**/art/sections/notebook.png", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );

  await page.goto("/caderno");
  const heading = page.getByRole("heading", { name: "Meu caderno", level: 1 });

  await expect(heading).toBeVisible();
  await expect(page.locator(".notebook .masthead-art")).toHaveCount(0);
  await expect(heading).toHaveCSS(
    "font-size",
    project.name === "celular" ? "40.5px" : "54px",
  );

  await page.setViewportSize({ width: 740, height: 620 });
  const hero = page.locator(".notebook .masthead");
  const [heroHeight, copyHeight, padding] = await hero.evaluate((element) => {
    const style = getComputedStyle(element);
    return [
      element.getBoundingClientRect().height,
      element.querySelector(".masthead-copy")?.getBoundingClientRect().height ?? 0,
      Number.parseFloat(style.paddingTop) + Number.parseFloat(style.paddingBottom),
    ];
  });
  expect(heroHeight - copyHeight - padding).toBeLessThanOrEqual(1);
  const copyWidth = await hero
    .locator(".masthead-copy")
    .evaluate((copy) => copy.getBoundingClientRect().width);
  expect(copyWidth).toBeCloseTo(
    await hero.evaluate((element) => element.getBoundingClientRect().width),
    0,
  );
});

test("o catálogo de redação descarta a ilustração ausente", async ({ page }) => {
  await page.route("**/art/sections/writing.png", (route) =>
    route.fulfill({ status: 404, body: "" }),
  );

  await page.goto("/redacoes");

  await expect(page.getByRole("heading", { name: "Oficina de redação" })).toBeVisible();
  await expect(page.locator(".pr-banner .masthead-art")).toHaveCount(0);
  await page.setViewportSize({ width: 740, height: 620 });
  const bannerHeight = await page
    .locator(".pr-banner")
    .evaluate((banner) => banner.getBoundingClientRect().height);
  expect(bannerHeight).toBeLessThan(205);
});

test("uma aula ausente mantém o caminho para a biblioteca e a busca", async ({
  page,
}) => {
  const response = await page.goto("/aulas/matematica/aula-sem-cadastro");

  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Conteúdo não encontrado", level: 1 }),
  ).toBeVisible();
  const trail = page.getByRole("navigation", { name: "Caminho da página" });
  await expect(trail.getByRole("link", { name: "Biblioteca" })).toHaveAttribute(
    "href",
    "/aulas",
  );
  await expect(page.getByRole("link", { name: "Buscar no Atlas" })).toHaveAttribute(
    "href",
    "/busca",
  );
});

for (const [name, path] of Object.entries(routes)) {
  test(`a tela ${name} carrega e mantém o layout durante a rolagem`, async ({
    page,
    baseURL,
  }) => {
    const errors = await watch(page, new URL(path, baseURL).origin);
    const issues = await render(page, path, name, errors);

    expect(issues, path).toEqual([]);
    const expected = content[name as keyof typeof routes];

    if (expected) {
      await expect(page.getByRole("main")).toContainText(expected);
    }

    if (name === "proposta") {
      await expect(
        page.getByRole("img", { name: "Escala", exact: true }),
      ).toBeVisible();
    }

    if (["leitura", "rapida", "exercicios", "exemplos"].includes(name)) {
      const active = page
        .getByRole("navigation", { name: "Abas da aula" })
        .locator('a[aria-current="page"]');

      await expect(active).toHaveAttribute("href", path);
    }
  });
}
