import { expect, type Page } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { mark, marked } from "./answers";

test.beforeEach(async ({ page, site }) => {
  await enrol(page, site);
});

test("o fim da leitura leva à verificação sem recarregar e a aprovação registra a leitura", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${routes.leitura}`);
  await mark(page);
  const trail = page.getByRole("navigation", { name: "Etapas da aula" });
  const ending = page.getByRole("region", { name: "Ao terminar a leitura" });
  const shortcut = ending.getByRole("link", { name: "Fazer a verificação" });

  await expect(
    ending.getByRole("button", { name: "Concluir sem verificar" }),
  ).toBeEnabled();
  await expect(shortcut).not.toHaveClass(/primary/);
  await expect(page.locator("main .button.primary")).toHaveText([
    "Próxima etapa: Exemplos",
  ]);
  await expect(shortcut).toHaveAttribute("href", `${routes.exercicios}#verificacao`);
  await shortcut.click();
  await expect(page).toHaveURL(/\?modo=exercicios#verificacao$/);
  await expect(page.getByRole("button", { name: "Iniciar verificação" })).toBeFocused();
  await expect(trail.getByRole("link", { name: /^Exercícios\b/ })).toHaveAttribute(
    "aria-current",
    "step",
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
  await expect(trail.getByRole("link", { name: /^Teoria\b/ })).toContainText(
    "Concluída",
  );
  await expect(trail.getByRole("link", { name: /^Exercícios\b/ })).toContainText(
    "Verificação aprovada",
  );

  await result.getByRole("link", { name: "Abrir a Aula rápida" }).click();
  await expect(page).toHaveURL(/\?modo=rapida$/);
  await expect(
    page.getByRole("heading", { name: "Aula rápida", exact: true }),
  ).toBeVisible();
  await trail.getByRole("link", { name: /^Teoria\b/ }).click();
  await expect(
    page.getByRole("region", { name: "Ao terminar a leitura" }).getByRole("button", {
      name: "Concluída",
      exact: true,
    }),
  ).toHaveAttribute("aria-pressed", "true");
  expect(await marked(page)).toBe(true);
});

async function answer(page: Page, values: number[]) {
  for (const [index, value] of values.entries()) {
    const group = page.getByRole("group", { name: `Questão ${index + 1} de 3` });
    await group.getByRole("radio", { name: new RegExp(`\\b${value}\\b`) }).check();
  }
}
