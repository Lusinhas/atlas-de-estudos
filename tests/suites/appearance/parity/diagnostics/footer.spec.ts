import { expect, test } from "@playwright/test";
import { compareApprovedPage } from "~/appearance/approved";
import { compareAutoLayout } from "~/appearance/parity/geometry";
import { atlasFooter, openFooterPair } from ".";

test("a diferença exclusivamente do rodapé fica documentada e o DOM é restaurado", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await openFooterPair(page, other);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  const original = await page.evaluate(() => scrollY);

  const result = await compareApprovedPage(page, other, info.outputPath("pagina"));
  expect(result.issues).toEqual([]);
  expect(result.raster.different).toBeGreaterThan(0);
  expect(result.raster.maps.length).toBeGreaterThan(0);
  expect(await Bun.file(result.raster.maps[0].path).exists()).toBe(true);
  expect(result.normalized).toMatchObject({ different: 0, complete: true });
  expect(result.expectedDifferences).toEqual([
    expect.objectContaining({
      reason: expect.stringContaining("rodapé global legado"),
    }),
  ]);
  await expect(page.locator("footer")).toHaveAttribute("style", "display:block");
  await expect(page.locator("footer")).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(original);
});

test("um único pixel residual fora do rodapé mantém a página bloqueada", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await openFooterPair(page, other);
  await other.locator("#dot").evaluate((dot: HTMLElement) => {
    dot.style.backgroundColor = "rgb(254 255 255)";
  });

  const result = await compareApprovedPage(page, other, info.outputPath("residual"));
  expect(result.raster.different).toBeGreaterThan(1);
  expect(result.normalized).toMatchObject({
    complete: true,
    different: 1,
    channels: [1, 0, 0, 0],
    bounds: { x: 25, y: 950, width: 1, height: 1 },
  });
  expect(result.issues).toContainEqual(
    expect.stringContaining("sem rodapé: página inteira: 1 de"),
  );
  expect(result.expectedDifferences?.[0].issue).toBe(
    `${result.raster.different - 1} pixels da página inteira mudaram com o rodapé`,
  );
  await expect(page.locator("footer")).toBeVisible();
});

test("um rodapé sem a assinatura do Atlas legado permanece no raster bruto", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  const unknown = atlasFooter.replace('aria-label="Rodapé"', 'aria-label="Fontes"');
  await openFooterPair(page, other, unknown);

  const result = await compareApprovedPage(page, other, info.outputPath("outro"));
  expect(result.issues).toContainEqual(expect.stringContaining("página inteira:"));
  expect(result.normalized).toBeUndefined();
  expect(result.expectedDifferences).toBeUndefined();
});

test("um pixel que desaparece entre as capturas ainda bloqueia se ficava antes do rodapé", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await openFooterPair(page, other);
  const dot = page.locator("#dot");
  await dot.evaluate((node: HTMLElement) => {
    node.style.backgroundColor = "rgb(254 255 255)";
  });
  const screenshot = page.screenshot;
  page.screenshot = async (options) => {
    if (!(await page.locator("footer").isVisible())) {
      await dot.evaluate((node: HTMLElement) =>
        node.style.removeProperty("background-color"),
      );
    }

    return screenshot.call(page, options);
  };

  try {
    const result = await compareApprovedPage(
      page,
      other,
      info.outputPath("transitorio"),
    );
    expect(result.normalized).toMatchObject({ complete: true, different: 0 });
    expect(result.issues).toContain(
      "o raster bruto mudou antes do rodapé legado (contagem de pixels: 1)",
    );
    expect(result.expectedDifferences?.[0].issue).toContain(
      String(result.raster.different - 1),
    );
  } finally {
    page.screenshot = screenshot;
  }
});

test("registrar os controles do rodapé conserva um link ausente no conteúdo", async ({
  page,
  context,
}, info) => {
  const other = await context.newPage();
  await openFooterPair(page, other);
  await page.locator("main").evaluate((main) => {
    const link = document.createElement("a");
    link.href = "/aulas";
    link.textContent = "Material da aula";
    main.append(link);
  });
  const layout = await compareAutoLayout(page, other, info.outputPath("ancoras"));
  expect(layout.expectedDifferences).toContainEqual(
    expect.objectContaining({
      issue: expect.stringContaining("nav:Rodapé"),
      reason: expect.stringContaining("rodapé global"),
    }),
  );
  expect(layout.issues).toContainEqual(
    expect.stringMatching(/ausente.*Material da aula/),
  );
});
