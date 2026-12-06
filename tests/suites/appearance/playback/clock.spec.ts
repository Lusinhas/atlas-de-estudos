import { expect, test } from "@playwright/test";
import { pause, readyPaint } from "./clock";

test("recupera o relógio após uma troca de documento com hora divergente", async ({
  page,
}) => {
  const future = Date.now() + 120_000;
  await page.clock.install({ time: future });
  await page.setContent("<main>Nova página</main>");
  await page.evaluate(() => {
    const original = Date.now;
    Date.now = () => original() - 60_000;
  });

  await pause(page);
  const date = await page.evaluate(() => new Date().toISOString());
  expect(Date.parse(date)).toBeGreaterThanOrEqual(future);

  const before = await page.evaluate(() => performance.now());
  await page.clock.runFor(48);
  const after = await page.evaluate(() => performance.now());
  expect(after - before).toBe(48);
});

test("decodifica imagens carregadas dentro da área capturada", async ({ page }) => {
  await page.setContent(`
    <img id="visible" decoding="async" width="32" height="32">
    <img id="outside" decoding="async" width="32" height="32"
      style="position:absolute;top:200vh">
    <script>
      const imageUri = 'data:image/svg+xml,' + encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>',
      );
      for (const image of document.images) {
        image.src = imageUri;
      }

      const decode = HTMLImageElement.prototype.decode;
      HTMLImageElement.prototype.decode = async function () {
        await decode.call(this);
        this.dataset.decoded = 'true';
      };
    </script>
  `);

  await readyPaint(page);
  await expect(page.locator("#visible")).toHaveAttribute("data-decoded", "true");
  await expect(page.locator("#outside")).not.toHaveAttribute("data-decoded");
});

test("espera a imagem visível que chegou depois da troca de documento", async ({
  page,
}) => {
  const origin = "http://127.0.0.1:19049";
  const request = Promise.withResolvers<void>();
  const deliver = Promise.withResolvers<void>();
  await page.route(`${origin}/imagem.svg`, async (route) => {
    request.resolve();
    await deliver.promise;
    await route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32"/>',
    });
  });
  await page.route(`${origin}/`, (route) =>
    route.fulfill({
      contentType: "text/html",
      body: '<img src="/imagem.svg" width="32" height="32">',
    }),
  );
  await page.goto(origin, { waitUntil: "domcontentloaded" });
  await request.promise;
  const paint = readyPaint(page);
  try {
    const result = await Promise.race([
      paint.then(() => "pronta"),
      Bun.sleep(100).then(() => "pendente"),
    ]);
    expect(result).toBe("pendente");
  } finally {
    deliver.resolve();
    await paint;
  }

  await expect(page.locator("img")).toHaveJSProperty("naturalWidth", 32);
});
