import { expect } from "@playwright/test";
import { routes } from "~/features/rendering/routes/routes";
import { enrol } from "~/platform/accounts";
import { test as signed } from "~/platform/hosting/site";

signed(
  "o estudante conectado vê as ações do caderno nas mesmas páginas",
  async ({ page, site }) => {
    await enrol(page, site);
    await page.goto(`${site.origin}${routes.leitura}`);
    const finish = page.getByRole("region", { name: "Ao terminar a leitura" });
    await expect(
      finish.getByRole("button", { name: "Concluir sem verificar" }),
    ).toBeEnabled();
    await expect(finish.getByRole("link", { name: "Entrar", exact: true })).toHaveCount(
      0,
    );
    await page.getByRole("button", { name: /^Anotações/ }).click();
    await expect(
      page
        .getByRole("dialog", { name: "Minhas anotações" })
        .getByRole("textbox", { name: "Anotação sobre a aula" }),
    ).toBeVisible();

    await page.goto(`${site.origin}${routes.curso}`);
    await expect(
      page.getByRole("progressbar", { name: "Aulas concluídas" }),
    ).toBeVisible();
    await page.goto(`${site.origin}${routes.matematica}`);
    await expect(page.getByRole("checkbox", { name: /^Concluir:/ })).toHaveCount(1);
    await expect(
      page.getByRole("progressbar", { name: "Seu progresso" }),
    ).toBeVisible();
  },
);
