import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { showDraft } from "./draft";

test.use({ reducedMotion: "reduce" });

test("a oficina indica a seção aberta e registra o rascunho da atividade", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  await page.goto(address(site, "/redacoes"));
  const areas = page.getByRole("navigation", { name: "Áreas da oficina de redação" });
  await expect(areas.getByRole("link", { name: /Propostas/ })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await areas.getByRole("link", { name: /Modelos/ }).click();
  await expect(page).toHaveURL(/\/redacoes\/modelos$/);
  await expect(areas.getByRole("link", { name: /Modelos/ })).toHaveAttribute(
    "aria-current",
    "page",
  );

  await page.goto(address(site, "/redacoes/atividades/convocacao-comunitaria"));
  await showDraft(page);
  const draft = page.getByRole("textbox", { name: "Texto da redação" });
  const state = page.locator(".wr-draft-state");
  await expect(state).toContainText("0 palavras");

  await draft.fill("Convocamos os moradores");
  await expect(state).toContainText("Alterações não salvas");
  await expect(state).toContainText("3 palavras");

  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect(state).toContainText("Salvo na sua conta");
  await page.reload();
  await showDraft(page);

  await expect(page.getByRole("textbox", { name: "Texto da redação" })).toHaveValue(
    "Convocamos os moradores",
  );
});

test("o repertório e a atividade ausente usam a moldura da oficina", async ({
  page,
  site,
}) => {
  const trail = page.getByRole("navigation", { name: "Caminho da página" });
  const gutter = () =>
    page
      .getByRole("main")
      .locator(".page")
      .evaluate((frame) => {
        const style = getComputedStyle(frame);
        const box = frame.getBoundingClientRect();

        return [style.paddingTop, style.paddingBottom, box.left, box.width].join(" ");
      });

  await page.goto(address(site, "/redacoes/modelos/trajeto"));
  const expected = await gutter();

  await page.goto(address(site, "/redacoes/repertorios/mapas"));
  await expect(page.getByRole("heading", { name: "Mapas de percurso" })).toBeVisible();
  await expect(
    trail.getByRole("link", { name: "Repertórios de redação" }),
  ).toHaveAttribute("href", "/redacoes/repertorios");
  expect(await gutter()).toBe(expected);

  const missing = await page.goto(address(site, "/redacoes/atividades"));
  expect(missing?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "Conteúdo não encontrado" }),
  ).toBeVisible();
  expect(await gutter()).toBe(expected);
  await page
    .getByRole("navigation", { name: "Caminho da página" })
    .getByRole("link", { name: "Oficina de redação" })
    .click();
  await expect(page).toHaveURL(/\/redacoes$/);
});
