import { expect } from "@playwright/test";
import {
  elsewhere,
  following,
  publishFollowingLesson,
  publishOtherCourse,
  reading,
} from "~/features/study/support/lessons";
import { enrol } from "~/features/study/support/student";
import {
  advance,
  complete,
  settle,
  surprise,
  surpriseDraws,
} from "~/features/study/support/surprise";
import { test } from "~/platform/hosting/site";

test.beforeEach(async ({ page, site }) => {
  await publishFollowingLesson(site);
  await enrol(page, site);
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
  const draws = surpriseDraws(page);
  await page.goto(`${site.origin}${reading}`);
  await complete(page);
  await page.goto(`${site.origin}/aulas`);
  await page.goto(`${site.origin}${following}`);

  await settle(page, "Marcar aula como concluída");
  expect(draws).toEqual([]);
  await expect(surprise(page)).toHaveCount(0);
});

test("ir a uma aula de outro curso e voltar não sorteia o treino surpresa", async ({
  page,
  site,
}) => {
  await publishOtherCourse(site);
  const draws = surpriseDraws(page);
  await page.goto(`${site.origin}${reading}`);
  await complete(page);

  await page.goto(`${site.origin}${elsewhere}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Cinemática");
  await settle(page, "Marcar aula como concluída");
  await page.goto(`${site.origin}${reading}`);
  await settle(page, "Aula concluída");

  expect(draws).toEqual([]);
  await expect(surprise(page)).toHaveCount(0);
});
