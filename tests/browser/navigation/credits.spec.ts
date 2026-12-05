import { expect, test } from "@playwright/test";

test.use({ javaScriptEnabled: false });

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
