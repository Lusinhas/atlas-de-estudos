import { expect, type Page } from "@playwright/test";
import {
  following,
  publishFollowingLesson,
  reading,
} from "~/features/study/support/lessons";
import { enrol } from "~/features/study/support/student";
import { complete } from "~/features/study/support/surprise";
import { test } from "~/platform/hosting/site";

test("o curso continua pela próxima aula e carimba as aulas concluídas", async ({
  page,
  site,
}) => {
  await publishFollowingLesson(site);
  await enrol(page, site);
  const course = `${site.origin}/aulas/matematica`;
  const head = page.locator(".st-cover");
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
  await expect(stamp(page, "Unidades do desenho")).toHaveText("Concluída");
  await expect(stamp(page, "Medir um trajeto")).toHaveCount(0);
  await expect(row(page, "Unidades do desenho").locator(".st-index")).toHaveText("1.1");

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

function stamp(page: Page, title: string) {
  return row(page, title).locator(".st-done");
}
