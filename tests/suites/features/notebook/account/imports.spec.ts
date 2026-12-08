import { expect, test } from "@playwright/test";
import { enter, notebookSite, seed, student } from "./site";

test.describe.configure({ timeout: 90_000 });

test("as anotações de antes da entrada são oferecidas, adiadas e adicionadas", async ({
  page,
  context,
}) => {
  const site = await notebookSite();

  try {
    await page.goto(`${site.origin}/aulas`);
    await seed(
      page,
      [
        {
          collection: "note",
          recordId: "lesson:unidades",
          value: { body: "Escala antes de entrar.", anchorLabel: "Unidades" },
        },
      ],
      "atlas-vivo",
    );

    const { token } = await student(site);
    await enter(context, site, token);
    await page.goto(`${site.origin}/caderno`);

    const offer = page.getByRole("region", {
      name: "Encontramos anotações salvas neste aparelho. Adicionar ao seu caderno?",
    });
    await expect(offer).toContainText("1 registro");
    await offer.getByRole("button", { name: "Agora não" }).click();

    const later = page.getByRole("region", {
      name: "Anotações deste aparelho fora do caderno",
    });
    await expect(later).toBeVisible();
    await page.reload();
    await expect(later).toBeVisible();
    await expect(later.getByRole("button", { name: "Agora não" })).toHaveCount(0);

    await later.getByRole("button", { name: "Adicionar" }).click();
    await expect(page.locator(".toast-card")).toContainText(
      "Anotações deste aparelho adicionadas ao seu caderno.",
    );
    await expect(later).toHaveCount(0);
    await expect(
      page.getByRole("article").filter({ hasText: "Escala antes de entrar." }),
    ).toBeVisible();

    await page.reload();
    await expect(page.getByRole("article")).toHaveCount(1);
    await expect(later).toHaveCount(0);
  } finally {
    await site.close();
  }
});
