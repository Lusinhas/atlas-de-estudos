import { expect } from "@playwright/test";
import { enter, open, recordId } from "~/features/disciplines/support/editor";
import { test } from "~/platform/hosting/site";

test("a categoria leva às suas disciplinas e cria uma disciplina já vinculada", async ({
  page,
  site,
}) => {
  await enter(page, site);
  await open(page, site, "/admin/categorias");
  const records = page.getByRole("table", { name: "Registros editoriais" });
  const create = records.getByRole("link", { name: "Nova disciplina em Matemática" });
  await expect(create).toHaveAttribute(
    "href",
    "/admin/disciplinas/novo?categoria=matematica",
  );
  const jump = records.getByRole("link", { name: "Ver 1 disciplina de Matemática" });
  await expect(jump).toHaveAttribute(
    "href",
    /^\/admin\/categorias\/[^#]+#disciplinas$/,
  );

  await jump.click();
  const family = page.getByRole("region", { name: "Disciplinas desta categoria" });
  await expect(family.getByRole("link", { name: /^Matemática/ })).toHaveAttribute(
    "href",
    /^\/admin\/disciplinas\//,
  );
  await family.getByRole("link", { name: "Nova disciplina nesta categoria" }).click();
  await expect(page).toHaveURL(/\/admin\/disciplinas\/novo\?categoria=matematica$/);
  await expect(page.getByLabel("Categoria")).toHaveValue("matematica");

  await page.getByLabel("Nome da disciplina").fill("Geometria");
  await page.getByLabel("Identificador na URL").fill("geometria");
  await page.getByRole("button", { name: "Criar registro" }).click();
  const course = await recordId(page, "disciplinas");
  const stages = page.getByRole("region", { name: "Etapas desta disciplina" });
  await expect(stages).toContainText("Esta disciplina ainda não tem etapas.");

  await stages.getByRole("link", { name: "Nova etapa nesta disciplina" }).click();
  await expect(page).toHaveURL(
    `${site.origin}/admin/etapas/novo?disciplina=${encodeURIComponent(course)}`,
  );
  await expect(page.getByLabel("Disciplina")).toHaveValue(course);
});
