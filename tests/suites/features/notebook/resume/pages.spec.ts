import { expect, test } from "@playwright/test";
import { notebookSite } from "~/features/notebook/account/site";
import { title } from "~/features/notebook/seeds/records";
import { freshPage, pushed } from "~/features/notebook/seeds/sync";
import { admit, student } from "~/platform/accounts";

test.describe.configure({ timeout: 90_000 });

test("Meu caderno espera a primeira troca num navegador novo", async ({
  page,
  context,
  browser,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await pushed(page, site);
    const { other, fresh, release } = await freshPage(browser, page, context);

    try {
      await fresh.goto(`${site.origin}/caderno`);
      const start = fresh.locator(".nb-start");
      const empty = fresh.getByRole("heading", { name: "Nenhum registro no caderno" });

      await expect(start).toHaveAttribute("data-pending", "true");
      await expect(start.getByRole("status")).toHaveText("Abrindo seus registros…");
      await expect(start.locator(".waiting-row > .waiting-tile")).toHaveCount(2);
      await expect(empty).toHaveCount(0);

      release();
      const records = fresh.getByRole("region", { name: "Seus registros" });
      await expect(records.getByRole("article").filter({ hasText: title })).toHaveCount(
        1,
      );
      await expect(start).toHaveCount(0);
    } finally {
      await other.close();
    }
  } finally {
    await site.close();
  }
});

test("o caderno de erros espera a primeira troca num navegador novo", async ({
  page,
  context,
  browser,
}) => {
  const site = await notebookSite();

  try {
    const { token } = await student(site);
    await admit(context, site, token);
    await pushed(page, site);
    const { other, fresh, release } = await freshPage(browser, page, context);

    try {
      await fresh.goto(`${site.origin}/caderno/erros`);
      const mistakes = fresh.getByRole("region", { name: "Questões classificadas" });

      await expect(mistakes.getByRole("status")).toHaveText(
        "Abrindo o caderno de erros…",
      );
      await expect(mistakes.locator(".waiting-row > .waiting-tile")).toHaveCount(3);
      await expect(
        fresh.getByRole("heading", { name: "Nenhuma questão classificada" }),
      ).toHaveCount(0);

      release();
      await expect(
        mistakes.getByRole("link", { name: "Qual é a razão entre vinte e dez?" }),
      ).toBeVisible();
      await expect(
        mistakes.getByText("Cálculo", { exact: true }).first(),
      ).toBeVisible();
    } finally {
      await other.close();
    }
  } finally {
    await site.close();
  }
});
