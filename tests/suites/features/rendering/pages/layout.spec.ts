import { expect, test } from "@playwright/test";

test.describe.configure({ mode: "parallel" });

test.use({ screenshot: "only-on-failure" });

test("a entrada do caderno do visitante dispensa a ilustração e ocupa a largura", async ({
  page,
}, { project }) => {
  await page.goto("/caderno");
  const heading = page.getByRole("heading", { name: "Meu caderno", level: 1 });
  const invite = page.getByRole("region", { name: "Entre para usar seu caderno" });

  await expect(heading).toBeVisible();
  await expect(invite).toBeVisible();
  await expect(page.locator(".notebook :is(.masthead-art, img)")).toHaveCount(0);
  await expect(heading).toHaveCSS(
    "font-size",
    project.name === "celular" ? "28px" : "36px",
  );

  await page.setViewportSize({ width: 740, height: 620 });
  const [head, box] = await Promise.all(
    [page.locator(".notebook > .masthead"), invite].map((part) =>
      part.evaluate((element) => {
        const { left, right } = element.getBoundingClientRect();

        return { left: Math.round(left), right: Math.round(right) };
      }),
    ),
  );

  expect(box).toEqual(head);
});

test("o catálogo de redação abre sem ilustração no cabeçalho", async ({ page }) => {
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

test("a capa mantém o ícone separado do título nas telas estreitas", async ({
  page,
}) => {
  await page.goto("/questoes");
  await page.evaluate(() => document.fonts.ready);

  for (const width of [320, 360, 720, 740]) {
    await page.setViewportSize({ width, height: 800 });
    const gap = await page.locator("main h1").evaluate((title) => {
      const icon = title.querySelector(".cover-mark");
      const range = document.createRange();

      if (!icon || !title.lastChild) {
        throw new Error("Capa incompleta");
      }

      range.selectNodeContents(title.lastChild);

      return range.getBoundingClientRect().left - icon.getBoundingClientRect().right;
    });

    expect(gap).toBeGreaterThanOrEqual(8);
  }
});
