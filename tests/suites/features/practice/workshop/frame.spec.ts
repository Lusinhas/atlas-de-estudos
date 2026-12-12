import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { showDraft } from "./draft";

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

  const step = page.getByRole("navigation", { name: "Próximo passo" });
  const choose = step.getByRole("link", { name: "Escolher uma proposta" });
  await expect(choose).toHaveAttribute("href", "/redacoes");
  await step.getByRole("link", { name: "Ver outros modelos" }).click();
  await expect(page).toHaveURL(/\/redacoes\/modelos$/);

  await page.goto(address(site, "/redacoes/repertorios"));
  const card = page.locator(".wr-ref").first();
  await card.locator("summary").click();
  await expect(card.getByText("Ideia central")).toBeVisible();
  const open = card.getByRole("link", { name: "Abrir repertório" });
  await expect(open).toHaveAttribute("href", "/redacoes/repertorios/mapas");
  await open.click();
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
