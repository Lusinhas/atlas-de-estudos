import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { showDraft } from "./draft";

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

test("a ficha e a continuação da redação cabem em 320 px", {
  tag: "@celular",
}, async ({ page, site }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto(address(site, "/redacoes/repertorios"));
  const card = page.locator(".wr-ref").first();
  await card.locator("summary").click();
  const open = card.getByRole("link", { name: "Abrir repertório" });
  const idea = card.getByRole("heading", { name: "Ideia central" });
  await expect(idea).toBeVisible();
  expect((await open.boundingBox())?.y).toBeGreaterThan(
    (await idea.boundingBox())?.y ?? 0,
  );

  for (const path of ["modelos/trajeto", "repertorios/mapas"]) {
    await page.goto(address(site, `/redacoes/${path}`));
    const step = page.getByRole("navigation", { name: "Próximo passo" });
    const links = step.getByRole("link");
    await expect(links).toHaveCount(2);
    const [back, choose] = await links.evaluateAll((items) =>
      items.map((item) => item.getBoundingClientRect().toJSON()),
    );
    expect(choose.bottom).toBeLessThan(back.top);
    expect(choose.width).toEqual(back.width);
    expect(choose.left).toBeGreaterThanOrEqual(0);
    expect(choose.right).toBeLessThanOrEqual(320);
  }
});
