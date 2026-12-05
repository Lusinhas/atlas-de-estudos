import { expect, test } from "@playwright/test";
import { legacyRecord } from "./fixture";

test("muda e remove uma causa e pratica outra questão do assunto", async ({ page }) => {
  await page.route("**/api/questions?*", async (route) => {
    const query = new URL(route.request().url()).searchParams;
    expect(query.get("subjects")).toBe("fracoes");
    await route.fulfill({
      json: { items: [{ id: "questao-a" }, { id: "questao-b" }] },
    });
  });
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await legacyRecord(page, "setting", "question-error:questao-a", {
    id: "questao-a",
    title: "Divisão de frações",
    href: "/questoes/questao-a",
    reason: "conceito",
    subjectId: "fracoes",
    subject: "Frações",
  });
  await page.getByRole("link", { name: "Caderno de erros" }).click();
  await expect(page.getByRole("heading", { name: "Divisão de frações" })).toBeVisible();
  await page.getByLabel("Por que você errou?").selectOption("calculo");
  await page.getByRole("button", { name: "Salvar motivo" }).click();
  await expect(page.getByText("Motivo salvo no caderno de erros.")).toBeVisible();
  await page.getByRole("button", { name: "Buscar outra questão do assunto" }).click();
  await expect(
    page.getByRole("link", { name: "Resolver questão do mesmo assunto" }),
  ).toHaveAttribute("href", "/questoes/questao-b");
  await page.reload();
  await expect(page.getByLabel("Por que você errou?")).toHaveValue("calculo");
  await page.getByRole("button", { name: "Remover classificação" }).click();
  await expect(page.getByRole("heading", { name: "Divisão de frações" })).toHaveCount(
    0,
  );
  await page.reload();
  await expect(page.getByRole("heading", { name: "Divisão de frações" })).toHaveCount(
    0,
  );
});
