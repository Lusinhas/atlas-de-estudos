import { expect, type Locator, type Page } from "@playwright/test";
import {
  publishFollowingLesson,
  publishOtherCourse,
} from "~/features/study/support/lessons";
import { test } from "~/platform/hosting/site";

test("o tempo de leitura do curso aparece no cartão e na capa, sem o zero", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  await publishFollowingLesson(site);
  await publishOtherCourse(site);
  await db.prepare("UPDATE lessons SET reading_minutes = 76 WHERE id = 'medir'").run();

  await page.goto(`${site.origin}/aulas`);
  const time = card(page, "Matemática").locator(".st-card-counts time");
  await expect(time).toHaveText("1h20");
  await expect(time).toHaveAttribute("datetime", "PT80M");
  expect(await lines(time)).toBe(1);
  await expect(card(page, "Física").locator("time")).toHaveCount(0);

  await page.goto(`${site.origin}/aulas/matematica`);
  const reading = datum(page, "Leitura");
  await expect(reading).toHaveText("1h20");
  expect(await lines(reading)).toBe(1);

  await page.goto(`${site.origin}/aulas/fisica`);
  await expect(datum(page, "Aulas")).toHaveText("1");
  await expect(datum(page, "Leitura")).toHaveCount(0);
});

function card(page: Page, title: string) {
  return page
    .getByRole("region", { name: "Cursos por disciplina" })
    .getByRole("article")
    .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
}

function datum(page: Page, term: string) {
  return page
    .locator(".st-cover .facts > div")
    .filter({ has: page.getByRole("term").filter({ hasText: term }) })
    .getByRole("definition");
}

function lines(target: Locator) {
  return target.evaluate((node) => {
    const height = node.getBoundingClientRect().height;
    const line = Number.parseFloat(getComputedStyle(node).lineHeight);

    return Math.round(height / line);
  });
}
