import { expect, test } from "../../inputs/browser";

import { lesson } from "../study";
import { attempt } from "./index";

test("a revisão exige leitura e dois acertos, inclusive pelo endereço direto", async ({
  page,
}) => {
  const quick = `${lesson}?modo=rapida`;
  const gate = page.locator(".quickGate");
  const panel = page.locator(".lessonMastery");
  const preview = page.getByRole("article", { name: "Revisão rápida" });

  await page.goto(quick);
  await expect(gate).toBeVisible();
  await expect(preview).toHaveCount(0);
  await gate.getByRole("link", { name: "Ler a aula" }).click();
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  await expect(page.getByRole("button", { name: "Aula concluída" })).toBeVisible();

  await page.goto(quick);
  await expect(gate).toContainText("Verificação a concluir");
  await gate.getByRole("link", { name: "Fazer a verificação" }).click();
  await panel.getByRole("button", { name: "Iniciar verificação" }).click();
  await expect(panel.getByRole("button", { name: "Próxima questão" })).toBeDisabled();
  await attempt(panel, [1, 0, 1]);
  await expect(panel.getByRole("status")).toContainText("Revise");
  await expect(panel).toContainText("1 de 3");

  await page.goto(quick);
  await expect(preview).toHaveCount(0);
  await gate.getByRole("link", { name: "Fazer a verificação" }).click();
  await panel.getByRole("button", { name: "Iniciar verificação" }).click();
  await attempt(panel, [1, 2, 1]);
  await expect(panel).toContainText("2 de 3");

  await page.goto(quick);
  await expect(preview).toBeVisible();
  await page.reload();
  await expect(preview).toBeVisible();
  await page.getByRole("button", { name: "Aula concluída" }).click();
  await expect(gate).toContainText("Leitura a concluir");
  await expect(preview).toHaveCount(0);
});

test("quem passa primeiro na verificação ainda precisa concluir a leitura", async ({
  page,
}) => {
  await page.goto(`${lesson}?modo=exercicios#verificacao`);
  const panel = page.locator(".lessonMastery");
  await panel.getByRole("button", { name: "Iniciar verificação" }).click();
  await attempt(panel, [1, 2, 0]);
  await expect(panel.getByRole("link", { name: "Voltar à teoria" })).toBeVisible();

  await page.goto(`${lesson}?modo=rapida`);
  const gate = page.locator(".quickGate");
  await expect(gate).toContainText("Leitura a concluir");
  await expect(gate).toContainText("Verificação concluída");
  await gate.getByRole("link", { name: "Ler a aula" }).click();
  await page.getByRole("button", { name: "Marcar aula como concluída" }).click();
  await expect(page.getByRole("button", { name: "Aula concluída" })).toBeVisible();

  await page.goto(`${lesson}?modo=rapida`);
  await expect(page.getByRole("article", { name: "Revisão rápida" })).toBeVisible();
});
