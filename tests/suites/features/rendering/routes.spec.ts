import { expect, test } from "@playwright/test";
import { render, watch } from "./page";
import { content, routes } from "./routes";

test.describe.configure({ mode: "parallel" });
test.use({ screenshot: "only-on-failure", reducedMotion: "reduce" });

test("a entrada do caderno do visitante dispensa a ilustração e ocupa a largura", async ({
  page,
}, { project }) => {
  const art: string[] = [];
  page.on("request", (request) => {
    if (new URL(request.url()).pathname.startsWith("/art/sections/notebook")) {
      art.push(request.url());
    }
  });

  await page.goto("/caderno");
  const heading = page.getByRole("heading", {
    name: "Entre para usar seu caderno",
    level: 1,
  });

  await expect(heading).toBeVisible();
  await expect(page.locator(".notebook :is(.masthead-art, img)")).toHaveCount(0);
  await expect(heading).toHaveCSS(
    "font-size",
    project.name === "celular" ? "28px" : "36px",
  );
  expect(art).toEqual([]);

  await page.setViewportSize({ width: 740, height: 620 });
  const head = page.locator(".notebook > .masthead");
  const bounds = await head.evaluate((element) => {
    const box = element.getBoundingClientRect();
    const part = (selector: string) =>
      element.querySelector(selector)?.getBoundingClientRect();

    return {
      copy: (part(".masthead-copy")?.left ?? 0) - box.left,
      actions: box.right - (part(".masthead-actions")?.right ?? 0),
    };
  });

  expect(bounds).toEqual({ copy: 0, actions: 0 });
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
        .getByRole("navigation", { name: "Etapas da aula" })
        .locator('a[aria-current="step"]');

      await expect(active).toHaveAttribute("href", path);
    }
  });
}
