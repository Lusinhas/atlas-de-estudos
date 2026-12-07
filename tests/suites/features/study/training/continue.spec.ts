import { expect } from "@playwright/test";
import {
  following,
  publishFollowingLesson,
  reading,
} from "~/features/study/support/lessons";
import { enrol } from "~/features/study/support/student";
import { test } from "~/platform/hosting/site";

test("o treino indica como continuar e conta o progresso de cada etapa", async ({
  page,
  site,
}) => {
  await publishFollowingLesson(site);
  await enrol(page, site);
  await page.goto(`${site.origin}/treinos/matematica`);
  const head = page.locator(".masthead");
  const stages = page.getByRole("navigation", { name: "Etapas do treino" });
  const current = stages.getByRole("link", { name: /^Medição/ });

  await expect(head.getByRole("link", { name: "Começar treino" })).toHaveAttribute(
    "href",
    reading,
  );
  await expect(current).toHaveAccessibleName(/0 de 2 atividades concluídas$/);

  await page.getByRole("button", { name: /^Concluir: .*Unidades do desenho$/ }).click();
  await expect(head.getByRole("link", { name: "Continuar treino" })).toHaveAttribute(
    "href",
    following,
  );
  await expect(head.locator(".st-data")).toContainText("Concluído50%");
  await expect(current).toHaveAccessibleName(/1 de 2 atividades concluídas$/);

  await page.getByRole("button", { name: /^Concluir: .*Medir um trajeto$/ }).click();
  await expect(
    head.getByRole("link", { name: "Escolher outro treino" }),
  ).toHaveAttribute("href", "/treinos");
  await expect(current).toHaveAttribute("data-done", "true");
});

test("as seções dos treinos trocam pela faixa de abas", async ({ page, site }) => {
  await page.goto(`${site.origin}/treinos`);
  const sections = page.getByRole("navigation", { name: "Seções dos treinos" });
  const tracks = sections.getByRole("link", { name: "Treinos por disciplina" });
  const strategies = sections.getByRole("link", { name: "Estratégias de prova" });

  await expect(tracks).toHaveAttribute("aria-current", "page");
  await expect(
    page.getByRole("region", { name: "Treinos por disciplina" }).getByRole("link"),
  ).toHaveAttribute("href", "/treinos/matematica");
  await strategies.click();
  await expect(page).toHaveURL(/\/treinos\/estrategias$/);
  await expect(
    page.getByRole("navigation", { name: "Seções dos treinos" }).getByRole("link", {
      name: "Estratégias de prova",
    }),
  ).toHaveAttribute("aria-current", "page");
});
