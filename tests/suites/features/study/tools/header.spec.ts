import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { resolved } from "~/platform/browser";
import { test } from "~/platform/hosting/site";

test("as ferramentas de leitura ficam no cabeçalho da etapa, separadas e com dica", async ({
  page,
  hasTouch,
}) => {
  await page.goto(routes.leitura);
  const head = page.locator(".st-stage-head");
  const size = head.getByRole("button", { name: "Tamanho do texto" });
  const offline = head.getByRole("link", { name: "Baixar para ler sem rede" });

  await expect(offline).toHaveAttribute("href", /\/caderno\/sem-rede\?aula=/);
  const [first, second] = await Promise.all([
    size.boundingBox(),
    offline.boundingBox(),
  ]);
  expect((second?.x ?? 0) - ((first?.x ?? 0) + (first?.width ?? 0))).toBeGreaterThan(4);
  await expect(head.locator(".st-stage-label")).toHaveCSS("padding-left", "0px");
  expect(await head.evaluate((node) => getComputedStyle(node).paddingLeft)).toBe(
    await resolved(page, "padding-left", "var(--pad-box)"),
  );

  if (!hasTouch) {
    await offline.hover();
    await expect(offline.locator(".st-tip")).toBeVisible();
    await expect(offline.locator(".st-tip")).toHaveText("Baixar para ler sem rede");
  }
});
