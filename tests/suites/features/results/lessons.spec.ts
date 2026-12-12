import { expect } from "@playwright/test";
import { publishFollowingLesson, reading } from "~/features/study/support/lessons";
import { complete } from "~/features/study/support/surprise";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test("a biblioteca mantém a marca da aula concluída ao refazer a busca", async ({
  page,
  site,
}) => {
  await publishFollowingLesson(site);
  await enrol(page, site);
  await page.goto(site.origin + reading);
  await complete(page);
  await page.goto(`${site.origin}/aulas?curso=matematica`);

  const list = page.getByRole("list", { name: "Aulas encontradas" });
  const done = list.getByRole("link", { name: /Unidades do desenho.*Concluída/u });
  const next = list.getByRole("link", { name: /Medir um trajeto/u });
  const search = page.locator("[data-catalog-filter]").getByRole("searchbox");

  await expect(done.locator(".st-done-mark")).toBeVisible();
  await expect(next.locator(".st-index")).toHaveText("2");
  await expect(next).not.toHaveAccessibleName(/Concluída/u);

  await search.fill("trajeto");
  await search.press("Enter");
  await expect(list.getByRole("link")).toHaveCount(1);
  await expect(next.locator(".st-index")).toHaveText("1");

  await search.fill("desenho");
  await search.press("Enter");
  await expect(done.locator(".st-done-mark")).toBeVisible();
  await expect(done.locator(".st-index > span").first()).toBeHidden();
  await expect(next).toHaveCount(0);
});
