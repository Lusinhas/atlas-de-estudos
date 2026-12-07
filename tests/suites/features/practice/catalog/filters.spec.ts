import { expect, test } from "@playwright/test";

test.use({ reducedMotion: "reduce" });

test("no celular, o botão de busca acompanha a largura dos campos", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });

  for (const path of ["/questoes", "/provas", "/redacoes"]) {
    await page.goto(path);
    const form = page.locator("form[data-catalog-filter]");
    const search = form.getByRole("searchbox", { name: "Pesquisar" });
    const field = await search.boundingBox();
    const submit = await form.locator("button[type=submit]").boundingBox();

    expect(submit?.x).toBeCloseTo(field?.x ?? Number.NaN, 0);
    expect(submit?.width).toBeCloseTo(field?.width ?? Number.NaN, 0);
  }
});
