import { expect } from "@playwright/test";
import {
  advance,
  answer,
  complete,
  following,
  publishFollowingLesson,
  reading,
  surprise,
  surpriseLocks,
} from "~/features/study/support/surprise";
import { resolved } from "~/features/study/support/tokens";
import { test } from "~/platform/hosting/site";

test.beforeEach(async ({ page, site }) => {
  await publishFollowingLesson(site);
  await page.addInitScript(() => {
    Math.random = () => 0;
  });
});

test("o treino surpresa aparece ao passar de uma aula a outra sem o Referer", async ({
  page,
  site,
}) => {
  const response = await page.goto(`${site.origin}${reading}`);
  expect(response?.headers()["referrer-policy"]).toBe("no-referrer");

  await advance(page);
  await expect(surprise(page)).toBeVisible();
  expect(await page.evaluate(() => document.referrer)).toBe("");
});

test("sem a Navigation API, a saída da aula anterior também abre o treino", async ({
  page,
  site,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "navigation", { value: undefined });
  });
  await page.goto(`${site.origin}${reading}`);

  await advance(page);
  await expect(surprise(page)).toBeVisible();
});

test("outra página entre as aulas não sorteia o treino surpresa", async ({
  page,
  site,
}) => {
  const draws: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/api/surprise-training/")) {
      draws.push(request.url());
    }
  });
  await page.goto(`${site.origin}${reading}`);
  await complete(page);
  await page.goto(`${site.origin}/aulas`);
  await page.goto(`${site.origin}${following}`);

  await expect(
    page.getByRole("button", { name: "Marcar aula como concluída" }),
  ).toBeEnabled();
  await expect.poll(() => surpriseLocks(page)).toBe(0);
  expect(draws).toEqual([]);
  await expect(surprise(page)).toHaveCount(0);
});

test("o treino surpresa mantém o foco e colore o retorno de cada questão", async ({
  page,
  site,
}) => {
  await page.goto(`${site.origin}${reading}`);
  await advance(page);
  const first = page.getByRole("group", { name: "Questão 1" });
  await first.getByRole("radio", { name: /\b10\b/ }).focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  await expect(first.getByRole("radio", { name: /\b100\b/ })).toBeFocused();

  await answer(page, [100, 20, 300]);
  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  await expect(page.getByText(/^1 de 3 acertos\./)).toBeVisible();
  const danger = await resolved(page, "background-color", "var(--danger-surface)");
  const success = await resolved(page, "background-color", "var(--success-surface)");
  const chosen = first.locator("label").filter({ has: page.locator(":checked") });
  await expect(chosen).toHaveAttribute("data-correct", "false");
  await expect(chosen).toHaveCSS("background-color", danger);
  await expect(first.getByRole("status")).toHaveCSS("background-color", danger);
  await expect(
    page.getByRole("group", { name: "Questão 2" }).getByRole("status"),
  ).toHaveCSS("background-color", success);

  await answer(page, [10, 20, 30]);
  await expect(first.getByRole("status")).toHaveCount(0);
  await page.getByRole("button", { name: "Corrigir respostas" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: "Pausa após o treino surpresa" }),
  ).toBeVisible();
});
