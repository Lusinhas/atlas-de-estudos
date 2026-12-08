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
  const head = page.locator(".st-cover");
  const stages = page.getByRole("navigation", { name: "Etapas do treino" });
  const current = stages.getByRole("link", { name: /^Medição/ });

  await expect(
    head.getByRole("link", { name: "Começar: Unidades do desenho" }),
  ).toHaveAttribute("href", reading);
  await expect(current).toHaveAccessibleName(/0 de 2 atividades concluídas$/);

  await page
    .getByRole("checkbox", { name: /^Concluir: .*Unidades do desenho$/ })
    .check();
  await expect(
    head.getByRole("link", { name: "Continuar treino: Medir um trajeto" }),
  ).toHaveAttribute("href", following);
  await expect(head.locator(".st-cover-progress")).toContainText("1 de 2 atividades");
  await expect(current).toHaveAccessibleName(/1 de 2 atividades concluídas$/);

  await page.getByRole("checkbox", { name: /^Concluir: .*Medir um trajeto$/ }).check();
  await expect(
    head.getByRole("link", { name: "Escolher outro treino" }),
  ).toHaveAttribute("href", "/treinos");
  await expect(current).toHaveAttribute("data-done", "true");

  await page.goto(`${site.origin}/treinos`);
  const row = page
    .getByRole("region", { name: "Treinos por disciplina" })
    .locator(".st-item");
  await expect(
    row.getByRole("progressbar", { name: "Atividades concluídas" }),
  ).toHaveAttribute("value", "2");
  await expect(row.locator(".st-item-cue")).toHaveText("Rever");
});

test("as seções dos treinos trocam pela faixa de abas", async ({ page, site }) => {
  await page.goto(`${site.origin}/treinos`);
  const sections = page.getByRole("navigation", { name: "Seções dos treinos" });
  const tracks = sections.getByRole("link", { name: "Treinos por disciplina" });
  const strategies = sections.getByRole("link", { name: "Estratégias de prova" });

  const catalog = page.getByRole("region", { name: "Treinos por disciplina" });

  await expect(tracks).toHaveAttribute("aria-current", "page");
  await expect(catalog.getByRole("link")).toHaveCount(1);
  await expect(catalog.getByRole("link", { name: "Matemática" })).toHaveAttribute(
    "href",
    "/treinos/matematica",
  );
  await expect(catalog.locator(".st-item-cue")).toHaveText("Começar");
  await strategies.click();
  await expect(page).toHaveURL(/\/treinos\/estrategias$/);
  await expect(
    page.getByRole("navigation", { name: "Seções dos treinos" }).getByRole("link", {
      name: "Estratégias de prova",
    }),
  ).toHaveAttribute("aria-current", "page");
});
