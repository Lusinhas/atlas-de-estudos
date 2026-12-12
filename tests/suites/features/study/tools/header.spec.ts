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

    await page.setViewportSize({ width: 320, height: 800 });
    const notes = head.locator(".st-notes-trigger");
    await notes.hover();
    await expect(notes.locator(".st-tip")).toBeInViewport({ ratio: 1 });
  }
});

test("a barra de leitura adapta os rótulos e mantém o menu dentro da tela", async ({
  page,
}) => {
  await page.setViewportSize({ width: 1360, height: 900 });
  await page.goto(routes.exercicios);
  const tools = page.getByRole("group", { name: "Ferramentas de leitura" });
  const offline = tools.getByRole("link", { name: "Baixar para ler sem rede" });
  const label = offline.getByText("Baixar", { exact: true });
  await expect(label).toBeVisible();

  await page.setViewportSize({ width: 320, height: 800 });
  await expect(label).toBeHidden();
  await tools.getByRole("button", { name: "Tamanho do texto" }).click();
  await expect(tools.getByRole("group", { name: "Tamanho do texto" })).toBeInViewport({
    ratio: 1,
  });
  await page.keyboard.press("Escape");
  await offline.click();
  await expect(page).toHaveURL(/\/caderno\/sem-rede\?aula=/);
});
