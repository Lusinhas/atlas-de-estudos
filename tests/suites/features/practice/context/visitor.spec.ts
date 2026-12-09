import { expect } from "@playwright/test";
import { enrol } from "~/platform/accounts";
import { question } from "~/platform/fixtures/catalog";
import { test } from "~/platform/hosting/site";
import { address } from "./address";

test.use({ reducedMotion: "reduce" });

const entry = (path: string) =>
  `/?${new URLSearchParams({ acesso: "entrar", next: path })}`;

test("o visitante responde a questão sem gravar e vê como entrar", async ({
  page,
  site,
}) => {
  const path = `/questoes/${question}`;
  await page.goto(address(site, path));

  const save = page.getByRole("link", { name: "Entrar para salvar" });
  await expect(save).toHaveAttribute("href", entry(path));
  await expect(page.getByRole("checkbox", { name: "Revisar depois" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Entre para anotar" })).toHaveAttribute(
    "href",
    entry(path),
  );
  await expect(
    page.getByRole("textbox", { name: "Anotação sobre a questão" }),
  ).toHaveCount(0);

  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await expect(page.getByText("para guardar seu progresso no caderno.")).toBeVisible();
  await expect(page.getByRole("group", { name: "Por que você errou?" })).toHaveCount(0);
});

test("o visitante escreve o rascunho e é convidado a entrar para salvar", async ({
  page,
  site,
}) => {
  const path = "/redacoes/atividades/convocacao-comunitaria";
  await page.goto(address(site, path));
  const views = page.getByRole("group", { name: "Mostrar" });
  if (await views.isVisible()) {
    await expect(async () => {
      await views.getByRole("button", { name: "Rascunho" }).click();
      await expect(page.locator(".wr-draft")).toBeVisible({ timeout: 1000 });
    }).toPass();
  }

  const draft = page.getByRole("textbox", { name: "Texto da redação" });
  await draft.fill("Convocamos os moradores");
  await expect(page.locator(".wr-draft-state")).toContainText("Rascunho não salvo");
  await expect(
    page.getByRole("link", { name: "Entre para salvar seu rascunho" }),
  ).toHaveAttribute("href", entry(path));
  await expect(page.getByRole("button", { name: "Salvar rascunho" })).toHaveCount(0);
});

test("o estudante conectado vê as ações do caderno no lugar dos convites", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  await page.goto(address(site, `/questoes/${question}`));

  await expect(page.getByRole("checkbox", { name: "Revisar depois" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Entrar para salvar" })).toHaveCount(0);
  await page.getByRole("radio", { name: /A Um/ }).check();
  await page.getByRole("button", { name: "Registrar resposta" }).click();
  await expect(page.getByRole("group", { name: "Por que você errou?" })).toBeVisible();
  await expect(page.getByText("para guardar seu progresso no caderno.")).toBeHidden();
});
