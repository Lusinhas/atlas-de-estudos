import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { mark, marked } from "./answers";

test.beforeEach(async ({ page, site }) => {
  await enrol(page, site);
});

test("o rodapé leva à etapa seguinte e a verificação fica com o destaque", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${routes.exemplos}`);
  await mark(page);
  await expect(page.locator("main .button.primary")).toHaveText([
    "Próxima etapa: Exercícios",
  ]);
  await page.getByRole("link", { name: "Próxima etapa: Exercícios" }).click();
  await expect(page).toHaveURL(/\?modo=exercicios$/);

  const next = page.getByRole("link", { name: "Abrir treino da etapa" });
  await expect(next).toHaveAttribute("href", "/treinos/matematica?etapa=medicao");
  await expect(next).not.toHaveClass(/primary/);
  await expect(page.locator("main .button.primary")).toHaveText([
    "Iniciar verificação",
  ]);

  await page.getByRole("link", { name: "Anterior" }).click();
  await page.getByRole("link", { name: "Anterior" }).click();
  const ending = page.getByRole("region", { name: "Ao terminar a leitura" });
  await expect(ending).toContainText("Responda às 3 questões da verificação.");
  await expect(ending.locator("dl, [data-done]")).toHaveCount(0);
  await expect(ending.getByText("Pendente")).toHaveCount(0);
  await ending.getByRole("button", { name: "Concluir sem verificar" }).click();
  const done = ending.getByRole("button", { name: "Concluída", exact: true });
  await expect(done).toHaveClass(/st-complete/);
  await expect(done).toHaveAttribute("aria-pressed", "true");
  await expect(ending).toContainText("Leitura registrada no seu caderno.");
  await expect(ending.locator("dl, [data-done]")).toHaveCount(0);
  expect(await marked(page)).toBe(true);
});
