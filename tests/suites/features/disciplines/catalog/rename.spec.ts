import { expect } from "@playwright/test";
import {
  enter,
  expectStill,
  open,
  radio,
  tile,
} from "~/features/disciplines/support/editor";
import { test } from "~/platform/hosting/site";

test("o nome de uma categoria editada chega à biblioteca e ao banco de questões", async ({
  page,
  site,
}) => {
  const name = "Matemática e suas Tecnologias";

  await enter(page, site);
  await open(page, site, "/admin/categorias/matematica");
  await page.getByLabel("Nome da categoria").fill(name);
  await tile(page, "Calculadora").click();
  const saved = page.waitForResponse(
    (response) => response.request().method() === "PUT",
  );
  await page.getByRole("button", { name: "Salvar registro" }).click();
  expect((await saved).ok()).toBe(true);
  await expect(radio(page, "Calculadora")).toBeChecked();

  await open(page, site, "/aulas");
  const filters = page.getByRole("form", { name: "Filtrar aulas" });
  const courses = page.getByRole("region", { name: "Cursos por disciplina" });
  await expect(
    filters.locator('a[href="/aulas?area=matematica"]').first(),
  ).toContainText(name);
  await expectStill(
    courses.getByRole("region", { name }).locator(".st-shelf-head"),
    "calculator",
  );
  await expectStill(
    courses
      .getByRole("listitem")
      .filter({ has: page.getByRole("link", { name: /^Matemática/ }) }),
    "calculator",
  );

  await open(page, site, "/questoes");
  const option = page.locator(
    'label.filters-choice:has(input[name="areas"][value="matematica"]) .filters-label',
  );
  await expect(option.first()).toHaveText(name);
});
