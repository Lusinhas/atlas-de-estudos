import { expect, test } from "../../inputs/browser";

import { lesson } from "../study";

test("o treino sorteado só bloqueia a disciplina após concluir a aula", async ({
  page,
}) => {
  await page.addInitScript(() => {
    const original = crypto.getRandomValues.bind(crypto);
    Object.defineProperty(crypto, "getRandomValues", {
      value: (buffer: ArrayBufferView) =>
        buffer instanceof Uint32Array && buffer.length === 1
          ? buffer.fill(0)
          : original(buffer),
    });
  });
  await page.clock.install();
  await page.goto(lesson);
  const complete = page.getByRole("button", { name: "Marcar aula como concluída" });
  const gate = page.getByRole("heading", { name: "Treino surpresa", exact: true });
  await expect(complete).toBeEnabled();
  await page.mouse.move(50, 120);
  await page.clock.runFor(35_000);
  await page.reload();
  await expect(complete).toBeEnabled();
  await expect(gate).toHaveCount(0);

  await complete.click();
  await expect(page.getByRole("button", { name: "Aula concluída" })).toBeVisible();
  await page.mouse.move(80, 130);
  await page.clock.runFor(90_000);
  await expect(gate).toHaveCount(0);
  await page.reload();
  await expect(page.getByRole("button", { name: "Aula concluída" })).toBeEnabled();
  await page
    .getByRole("link", { name: "Exemplos resolvidos", exact: true })
    .first()
    .click();
  await expect(page).toHaveURL(/modo=exemplos/);
  await expect(gate).toHaveCount(0);
  const next = page.locator('a[rel="next"][href*="curvas-de-nivel"]').first();
  await next.click();
  await expect(gate).toBeVisible();
  const cards = page.locator(".trainingCard");
  await expect(cards).toHaveCount(3);
  const grade = page.getByRole("button", { name: "Corrigir treino surpresa" });
  await expect(grade).toBeDisabled();

  for (const [index, choice] of [1, 2, 0].entries()) {
    await cards.nth(index).getByRole("radio").nth(choice).check();
  }

  await expect(page.getByRole("progressbar")).toHaveAttribute("value", "3");
  await expect(grade).toBeEnabled();
  await grade.click();
  await expect(gate).toHaveCount(0);
  await expect(
    page.getByRole("heading", { name: "Curvas de nível", exact: true }),
  ).toBeVisible();
});
