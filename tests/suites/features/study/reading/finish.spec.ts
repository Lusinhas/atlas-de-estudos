import { expect, type Page } from "@playwright/test";
import { routes } from "~/features/rendering/routes";
import { enrol } from "~/features/study/support/student";
import { test } from "~/platform/hosting/site";

test.beforeEach(async ({ page, site }) => {
  await enrol(page, site);
});

test("o fim da aula leva à verificação sem recarregar e a aprovação registra a leitura", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${routes.leitura}`);
  await mark(page);
  const flow = page.getByRole("navigation", { name: "Modos da aula" });
  const finish = page.getByRole("region", { name: "Ao terminar" });
  const step = finish.getByRole("link", { name: "Fazer a verificação" });

  await expect(
    finish.getByRole("button", { name: "Concluir sem verificar" }),
  ).toBeEnabled();
  await expect(step).toHaveClass(/primary/);
  await expect(step).toHaveAttribute("href", `${routes.exercicios}#verificacao`);
  await step.click();
  await expect(page).toHaveURL(/\?modo=exercicios#verificacao$/);
  await expect(page.getByRole("button", { name: "Iniciar verificação" })).toBeFocused();
  await expect(flow.getByRole("link", { name: "Exercícios" })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.getByRole("button", { name: "Iniciar verificação" }).click();
  await answer(page, [10, 20, 30]);
  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  const result = page.getByRole("region", { name: "Resultado da verificação" });
  await expect(result).toBeFocused();
  await expect(result).toContainText("3 de 3 acertos");
  await expect(result).toContainText(
    "A leitura foi registrada e a Aula rápida está liberada.",
  );
  await expect(flow.getByRole("link", { name: "Teoria" })).toHaveAccessibleDescription(
    "Leitura concluída.",
  );
  await expect(
    flow.getByRole("link", { name: "Exercícios" }),
  ).toHaveAccessibleDescription("Verificação aprovada.");

  await result.getByRole("link", { name: "Abrir a Aula rápida" }).click();
  await expect(page).toHaveURL(/\?modo=rapida$/);
  await expect(
    page.getByRole("heading", { name: "Aula rápida", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Ao terminar" }).getByRole("button", {
      name: "Concluída",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await marked(page)).toBe(true);
});

test("cada modo termina com o mesmo bloco e a etapa como próximo passo", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${routes.exemplos}`);
  await mark(page);
  const finish = page.getByRole("region", { name: "Ao terminar" });

  await expect(finish).toBeVisible();
  await expect(finish.getByText("Pendente").first()).toBeVisible();
  await finish.getByRole("button", { name: "Concluir sem verificar" }).click();
  await expect(
    finish.getByRole("button", { name: "Concluída", exact: true }),
  ).toHaveClass(/st-complete/);
  await expect(finish.locator("[data-done] dd").first()).toHaveText("Concluída");

  await page
    .getByRole("navigation", { name: "Modos da aula" })
    .getByRole("link", { name: "Exercícios" })
    .click();
  const next = page
    .getByRole("region", { name: "Ao terminar" })
    .getByRole("link", { name: "Abrir treino da etapa" });
  await expect(next).toHaveAttribute("href", "/treinos/matematica?etapa=medicao");
  await expect(next).not.toHaveClass(/primary/);
  await expect(page.locator("main .button.primary")).toHaveText([
    "Iniciar verificação",
  ]);
  expect(await marked(page)).toBe(true);
});

async function answer(page: Page, values: number[]) {
  for (const [index, value] of values.entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1} de 3` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }
}

function mark(page: Page) {
  return page.evaluate(() => {
    Object.assign(window, { atlasSamePage: true });
  });
}

function marked(page: Page) {
  return page.evaluate(() => "atlasSamePage" in window);
}
