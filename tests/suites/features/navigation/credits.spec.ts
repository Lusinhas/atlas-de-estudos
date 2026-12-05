import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

test("a barra inferior oferece somente os créditos em um botão centralizado", async ({
  page,
  hasTouch,
}) => {
  const footer = page.getByRole("contentinfo");
  const trigger = footer.getByRole("button", { name: "Créditos das artes" });
  await page.goto("/");
  await trigger.scrollIntoViewIfNeeded();

  await expect(footer.getByRole("button")).toHaveCount(1);
  await expect(footer.getByRole("link")).toHaveCount(0);
  await expect(footer).toHaveText("Créditos das artes", { useInnerText: true });

  const bar = await footer.boundingBox();
  const button = await trigger.boundingBox();

  if (!bar || !button) {
    throw new Error("O rodapé precisa estar visível para medir o botão.");
  }

  expect(button.height).toBeGreaterThanOrEqual(44);
  expect(button.width).toBeGreaterThanOrEqual(44);
  expect(Math.abs(button.x + button.width / 2 - (bar.x + bar.width / 2))).toBeLessThan(
    1,
  );

  if (hasTouch) {
    await trigger.tap();
  } else {
    await trigger.click();
  }

  const panel = footer.getByRole("dialog");
  await expect(panel).toBeVisible();
  await expect(panel).toBeInViewport({ ratio: 1 });
});

test("os créditos abrem pelo teclado e fecham com Escape ou ao clicar fora", async ({
  page,
}) => {
  const trigger = page.getByRole("button", { name: "Créditos das artes" });
  const panel = page.getByRole("dialog", { name: "Créditos das ilustrações" });
  await page.goto("/");
  await trigger.focus();
  await page.keyboard.press("Enter");

  await expect(panel).toBeVisible();
  await expect(
    panel.getByRole("link", { name: "Consultar obras e licenças" }),
  ).toHaveAttribute("href", "/art/credits.txt");
  await page.keyboard.press("Tab");

  await expect(panel.getByRole("button", { name: "Fechar créditos" })).toBeFocused();
  await page.keyboard.press("Escape");

  await expect(panel).toBeHidden();
  await expect(trigger).toBeFocused();

  await trigger.click();
  await panel.getByRole("button", { name: "Fechar créditos" }).click();

  await expect(panel).toBeHidden();
  await trigger.click();
  await page.getByRole("contentinfo").click({ position: { x: 3, y: 5 } });

  await expect(panel).toBeHidden();
});
