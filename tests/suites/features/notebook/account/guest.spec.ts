import { expect, test } from "@playwright/test";

const pages = ["/caderno", "/caderno/revisao", "/caderno/erros"];

test("o visitante recebe a entrada já renderizada em cada página do caderno", async ({
  page,
}) => {
  for (const path of pages) {
    const response = await page.goto(path);
    const main = page.getByRole("main");

    expect(await response?.text()).toContain("Entre para usar seu caderno");
    await expect(
      main.getByRole("heading", { level: 1, name: "Entre para usar seu caderno" }),
    ).toBeVisible();
    await expect(
      main.getByRole("link", { name: "Entrar", exact: true }),
    ).toHaveAttribute("href", `/?conta=entrar&next=${encodeURIComponent(path)}`);
    await expect(main.getByRole("link", { name: "Criar conta" })).toHaveCount(0);
    await expect(
      page.getByRole("navigation", { name: "Ferramentas do caderno" }),
    ).toHaveCount(0);
    await expect(main.getByRole("region", { name: "No seu caderno" })).toBeVisible();
  }
});

test("a página antiga de sincronização leva ao caderno com um aviso", async ({
  page,
}) => {
  await page.goto("/sincronizar");

  await expect(page).toHaveURL(/\/caderno$/u);
  await expect(page.locator(".toast-card")).toContainText(
    "A sincronização agora acontece pela sua conta.",
  );
  await expect(
    page.getByRole("heading", { level: 1, name: "Entre para usar seu caderno" }),
  ).toBeVisible();
});

test("estudar sem rede continua aberto ao visitante e explica o catálogo vazio", async ({
  page,
}) => {
  await page.goto("/caderno/sem-rede");
  const main = page.getByRole("main");

  await expect(
    main.getByRole("heading", { level: 1, name: "Estudar sem rede" }),
  ).toBeVisible();
  await expect(
    main.getByRole("heading", { name: "Nenhuma aula está pronta para baixar" }),
  ).toBeVisible();
  await expect(main.getByRole("link", { name: "Explorar aulas" })).toHaveAttribute(
    "href",
    "/aulas",
  );

  const [download, saved] = await Promise.all(
    ["Baixar um conjunto", "Neste aparelho"].map((name) =>
      main
        .getByRole("region", { name })
        .evaluate((box) => box.getBoundingClientRect().top),
    ),
  );
  expect(download).toBeLessThan(saved);
});
