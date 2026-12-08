import { expect } from "@playwright/test";
import {
  create,
  enter,
  expectStill,
  open,
  radio,
  recordId,
  tile,
} from "~/features/disciplines/support/editor";
import { test } from "~/platform/hosting/site";

const lesson = [{ type: "paragraph", text: "Filtração e decantação." }];

test("a equipe cria uma categoria e uma disciplina com ícones e o site mostra os dois", async ({
  page,
  site,
}) => {
  await enter(page, site);
  await open(page, site, "/admin/categorias/novo");
  await page.getByLabel("Nome da categoria").fill("Ciências da Natureza");
  await page.getByLabel("Identificador na URL").fill("natureza");
  await page.getByLabel("Posição na lista").fill("4");
  await tile(page, "Frasco de laboratório").click();
  await page.getByRole("button", { name: "Criar registro" }).click();
  await recordId(page, "categorias");
  await expect(radio(page, "Frasco de laboratório")).toBeChecked();
  await expect(page.getByLabel("Identificador na URL")).toHaveAttribute("readonly", "");

  await open(page, site, "/admin/disciplinas/novo");
  await page.getByLabel("Nome da disciplina").fill("Química");
  await page.getByLabel("Identificador na URL").fill("quimica");
  await page.getByLabel("Categoria").selectOption({ label: "Ciências da Natureza" });
  await tile(page, "Ímã").click();
  await page.getByRole("button", { name: "Criar registro" }).click();
  await recordId(page, "disciplinas");

  await open(page, site, "/admin/etapas/novo");
  await page.getByLabel("Disciplina").selectOption({ label: "Química" });
  await page.getByLabel("Nome da etapa").fill("Misturas");
  await page.getByLabel("Identificador na URL").fill("misturas");
  await page.getByRole("button", { name: "Criar registro" }).click();
  const stage = await recordId(page, "etapas");
  await create(page, site, "lessons", {
    moduleId: stage,
    slug: "separacao",
    title: "Separação de misturas",
    content: lesson,
    publishedAt: "2026-01-12T10:00:00Z",
  });

  await open(page, site, "/admin/aulas/novo");
  const options = page.locator(`datalist option[label="${stage}"]`);
  await expect(options).toHaveAttribute("value", "Misturas · Química");

  await open(page, site, "/aulas");
  const courses = page.getByRole("region", { name: "Cursos por disciplina" });
  const course = courses
    .getByRole("listitem")
    .filter({ has: page.getByRole("link", { name: /^Química/ }) });
  const shelf = courses.getByRole("region", { name: "Ciências da Natureza" });
  const head = shelf.locator(".st-shelf-head");
  await expectStill(head, "flask");
  await expectStill(course, "magnet");
  await expect(head).toContainText("1 curso");

  await open(page, site, "/aulas?area=natureza");
  const filters = page.getByRole("form", { name: "Filtrar aulas" });
  await expect(
    filters.locator('input[name="area"][value="natureza"]').first(),
  ).toBeChecked();
  await expect(courses.getByRole("region")).toHaveCount(1);
  await expectStill(head, "flask");

  await courses.getByRole("link", { name: /^Química/ }).click();
  await expect(page).toHaveURL(/\/aulas\/quimica$/);
  const heading = page.locator("main .masthead");
  await expect(heading.locator(".masthead-meta > span").first()).toHaveText(
    "Área: Ciências da Natureza",
  );
  await expectStill(
    page.getByRole("complementary", { name: "Sobre o curso" }),
    "magnet",
  );
});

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
