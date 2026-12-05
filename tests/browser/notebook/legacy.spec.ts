import { expect, test } from "@playwright/test";
import { legacyRecord } from "./fixture";

test("preserva o caderno anterior e mantém novas anotações após recarregar", async ({
  page,
}) => {
  await page.goto("/caderno");
  await expect(page.getByRole("heading", { name: "Comece seu caderno" })).toBeVisible();
  await legacyRecord(page, "note", "legado", {
    title: "Anotação anterior",
    text: "Texto guardado no formato anterior.",
  });

  await page.reload();
  await expect(page.getByRole("heading", { name: "Anotação anterior" })).toBeVisible();
  await page.getByText("Escrever uma anotação").click();
  await page.getByLabel("Título", { exact: true }).fill("Nota nova");
  await page.getByLabel("Anotação", { exact: true }).fill("Texto desta página.");
  await page.getByRole("button", { name: "Salvar anotação" }).click();
  await expect(page.getByText("Texto desta página.")).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Nota nova" })).toBeVisible();
  await expect(page.getByText("Texto guardado no formato anterior.")).toBeVisible();
});
