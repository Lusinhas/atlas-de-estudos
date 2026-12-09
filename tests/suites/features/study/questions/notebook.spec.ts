import { expect, test } from "@playwright/test";
import { enrol } from "~/platform/accounts";
import { closeBrowser, fixture } from "~/platform/hosting";
import { title, trainingQuestion } from "./lookup";

test("a questão concluída no treino aparece como Questão respondida no caderno", async ({
  page,
}) => {
  const site = await fixture();

  try {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    await trainingQuestion(db).run();
    await enrol(page, site);
    await page.goto(new URL("/treinos/matematica", site.origin).href);

    const row = page
      .getByRole("listitem")
      .filter({ has: page.getByText(title, { exact: true }) });
    await row.getByRole("checkbox", { name: /^Concluir: Resolver/ }).check();
    await expect(row).toHaveAttribute("data-done", "true");

    await page.goto(new URL("/caderno", site.origin).href);
    const record = page
      .getByRole("region", { name: "Seus registros" })
      .getByRole("article")
      .filter({ has: page.getByRole("heading", { name: title }) });

    await expect(record.locator(".nb-kind")).toHaveText("Questão respondida");
    await expect(
      record.getByRole("link", { name: `Abrir conteúdo: ${title}` }),
    ).toHaveAttribute("href", "/treinos/matematica");
  } finally {
    await closeBrowser(page, site);
  }
});
