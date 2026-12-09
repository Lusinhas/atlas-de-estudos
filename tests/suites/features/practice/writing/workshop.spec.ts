import { expect, type Page } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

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

const activity = "/redacoes/atividades/convocacao-comunitaria";

test("o rascunho salva sozinho depois de uma pausa na digitação", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  await page.goto(address(site, activity));
  await showDraft(page);
  const draft = page.getByRole("textbox", { name: "Texto da redação" });
  const state = page.locator(".wr-draft-state");

  await draft.fill("Convocamos os moradores para a reunião");
  await expect(state).toContainText("Alterações não salvas");
  await expect(state).toContainText(/Salvo na sua conta às \d{2}:\d{2}/, {
    timeout: 5000,
  });
  await expect(state).toContainText("6 palavras");

  await page.reload();
  await showDraft(page);
  await expect(page.getByRole("textbox", { name: "Texto da redação" })).toHaveValue(
    "Convocamos os moradores para a reunião",
  );
});

test("no celular, a proposta e o rascunho alternam no mesmo lugar", {
  tag: "@celular",
}, async ({ page, site }) => {
  await enrol(page, site);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(address(site, "/redacoes/espaco"));
  const views = page.getByRole("group", { name: "Mostrar" });
  const proposal = views.getByRole("button", { name: "Proposta" });
  const draft = page.getByRole("textbox", { name: "Texto da redação" });

  await expect(proposal).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Compare os comprimentos indicados.")).toBeVisible();
  await expect(draft).toBeHidden();

  await showDraft(page);
  await expect(page.getByText("Compare os comprimentos indicados.")).toBeHidden();
  await expect(page.getByRole("button", { name: "Salvar rascunho" })).toBeInViewport();
});

test("as abas da oficina cabem inteiras em 320 px", { tag: "@celular" }, async ({
  page,
  site,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });

  for (const path of ["/redacoes", "/redacoes/modelos", "/redacoes/repertorios"]) {
    await page.goto(address(site, path));
    const tabs = page
      .getByRole("navigation", { name: "Áreas da oficina de redação" })
      .getByRole("link");

    await expect(tabs).toHaveCount(3);
    for (const tab of await tabs.all()) {
      const fits = await tab.evaluate((link) => {
        const box = link.getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(link);
        const text = range.getBoundingClientRect();
        return (
          text.left >= box.left - 0.5 &&
          text.right <= box.right + 0.5 &&
          box.right <= innerWidth + 0.5
        );
      });
      expect(fits, `${path}: ${await tab.textContent()}`).toBe(true);
    }
  }
});

async function showDraft(page: Page) {
  const toggle = page.getByRole("group", { name: "Mostrar" });
  const draft = page.getByRole("textbox", { name: "Texto da redação" });

  if (!(await toggle.isVisible())) {
    return;
  }

  await expect(async () => {
    await toggle.getByRole("button", { name: "Rascunho" }).click();
    await expect(draft).toBeVisible({ timeout: 1000 });
  }).toPass();
}
