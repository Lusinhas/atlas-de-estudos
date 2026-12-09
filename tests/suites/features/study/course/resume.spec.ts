import { expect, type Page } from "@playwright/test";
import {
  following,
  publishFollowingLesson,
  reading,
} from "~/features/study/support/lessons";
import { complete } from "~/features/study/support/surprise";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test("o curso continua pela próxima aula e marca as aulas concluídas", async ({
  page,
  site,
}) => {
  await publishFollowingLesson(site);
  await enrol(page, site);
  const course = `${site.origin}/aulas/matematica`;
  const head = page.locator("main .masthead");
  const meter = page.getByRole("progressbar", { name: "Aulas concluídas" });

  await page.goto(course);
  await expect(
    head.getByRole("link", { name: "Começar: Unidades do desenho" }),
  ).toHaveAttribute("href", reading);
  await expect(head.getByRole("link", { name: "Treino guiado" })).toHaveAttribute(
    "href",
    "/treinos/matematica",
  );
  await expect(meter).toHaveAttribute("value", "0");

  await finish(page, `${site.origin}${reading}`);
  await page.goto(course);
  const resume = head.getByRole("link", { name: "Continuar: Medir um trajeto" });
  await expect(resume).toHaveAttribute("href", following);
  await expect(meter).toHaveAttribute("value", "1");
  await expect(mark(page, "Unidades do desenho")).toBeVisible();
  await expect(mark(page, "Medir um trajeto")).toHaveCount(0);
  await expect(row(page, "Medir um trajeto").locator(".st-index")).toHaveText("1.2");
  await expect(
    row(page, "Unidades do desenho").getByRole("link", { name: /Concluída/u }),
  ).toBeVisible();
  await expect(row(page, "Unidades do desenho").locator(".meta")).not.toContainText(
    "Concluída",
  );

  await page.goto(`${site.origin}/aulas`);
  const library = page.getByRole("region", { name: "Cursos por disciplina" });
  await expect(
    library.getByRole("progressbar", { name: "Aulas concluídas" }),
  ).toHaveAttribute("value", "1");
  await expect(library.locator(".st-item-cue")).toHaveText("Continuar");

  await finish(page, `${site.origin}${following}`);
  await page.goto(course);
  await expect(head.getByRole("link", { name: "Rever o curso" })).toHaveAttribute(
    "href",
    reading,
  );
  await expect(meter).toHaveAttribute("value", "2");
});

async function finish(page: Page, address: string) {
  await page.goto(address);
  await complete(page);
}

function row(page: Page, title: string) {
  return page
    .getByRole("list", { name: "Aulas da sequência" })
    .getByRole("listitem")
    .filter({ hasText: title });
}

function mark(page: Page, title: string) {
  return row(page, title).locator(".st-index > .st-done-mark");
}
