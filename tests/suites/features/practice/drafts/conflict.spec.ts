import { expect, type Locator, type Page } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { offline } from "~/features/practice/copy/frames";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { secondDevice } from "~/platform/notebook";
import { activity, drafts, essay, show, write } from "./editor";

test.use({ reducedMotion: "reduce" });
test.describe.configure({ timeout: 90_000 });

test("o aparelho que perde o conflito avisa e abre a cópia para restaurar", async ({
  page,
  site,
  browser,
}) => {
  await enrol(page, site);
  await page.goto(address(site, activity));
  await write(page, "Primeira versão");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect
    .poll(() => drafts(page, site.origin), { timeout: 15_000 })
    .toEqual(["Primeira versão"]);

  const other = await secondDevice(browser, page);

  try {
    other.release();
    await other.page.goto(address(site, activity));
    await show(other.page);
    const field = other.page.getByRole("textbox", { name: "Texto da redação" });
    await expect(field).toHaveValue("Primeira versão");

    await other.context.setOffline(true);
    await field.fill(offline);
    await other.page.getByRole("button", { name: "Salvar rascunho" }).click();
    await expect(other.page.locator(".wr-draft-state")).toContainText(
      "Salvo neste aparelho",
    );

    await write(page, essay);
    await page.getByRole("button", { name: "Salvar rascunho" }).click();
    await expect
      .poll(() => drafts(page, site.origin), { timeout: 15_000 })
      .toContain(essay);

    await other.context.setOffline(false);
    const notice = other.page.getByRole("status").filter({
      hasText: "guardado como cópia no seu caderno em",
    });
    await expect(notice).toContainText("Este rascunho mudou em outro aparelho", {
      timeout: 20_000,
    });
    await expect(field).toHaveValue(essay);
    await expect(notice).toBeInViewport();
    expect((await box(notice)).bottom).toBeLessThanOrEqual((await box(field)).top);
    await expect(other.page.locator(".toast-card")).toContainText(
      "Este rascunho mudou em outro aparelho.",
    );
    await expect(other.page.locator(".toast-card")).not.toContainText(
      "Rascunho salvo.",
    );

    const open = notice.getByRole("link", { name: "Abrir a cópia" });
    await expect(open).toHaveCSS("white-space", "nowrap");
    if ((other.page.viewportSize()?.width ?? 0) <= 720) {
      expect((await box(open)).height).toBeGreaterThanOrEqual(44);
    }

    await open.click();
    await expect(other.page).toHaveURL(/[?&]copia=/u);
    await drafting(other.page);
    const copy = other.page.getByRole("region", { name: "Cópia de rascunho" });
    await expect(copy).toContainText(offline);
    await expect(
      copy.getByRole("heading", { name: "Cópia de rascunho" }),
    ).toBeFocused();
    await expect(notice).toHaveCount(0);
    await expect(other.page.getByRole("link", { name: "Abrir a cópia" })).toHaveCount(
      0,
    );
    await expect(copy).toContainText(/Salva em \d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}/u);
    const panel = other.page.locator(".wr-draft");
    const foot = panel.locator(".wr-draft-foot.pr-member");
    await panel.evaluate((node) => node.scrollIntoView({ block: "end" }));
    expect((await box(panel)).bottom - (await box(foot)).bottom).toBeLessThan(2);

    await copy.getByRole("button", { name: "Restaurar este texto" }).click();
    await expect(field).toHaveValue(offline);

    const opened = other.page.url();
    await other.page.reload();
    await drafting(other.page);
    await expect(copy).toContainText(offline);
    await expect(copy).toBeInViewport();

    await copy.getByRole("link", { name: "Fechar cópia" }).click();
    await expect(copy).toHaveCount(0);
    await expect(notice).toHaveCount(0);
    await expect(other.page).toHaveURL(opened.replace(/\?.*$/u, ""));
    await drafting(other.page);
    await expect(
      other.page.getByRole("heading", { name: "Seu rascunho" }),
    ).toBeFocused();

    await other.page.goto(`${site.origin}/caderno`);
    const records = other.page.getByRole("region", { name: "Seus registros" });
    await expect(records.getByText("Cópia de rascunho", { exact: true })).toHaveCount(
      1,
    );
    await expect(records.getByText("Rascunho", { exact: true })).toHaveCount(1);

    await other.page.goto(site.origin);
    const resume = other.page.getByRole("region", { name: "Continuar estudando" });
    await expect(resume.getByText("Rascunho", { exact: true })).toHaveCount(1);
    await expect(resume.getByText("Cópia de rascunho")).toHaveCount(0);
  } finally {
    await other.context.close();
  }
});

async function drafting(page: Page) {
  const toggle = page.getByRole("group", { name: "Mostrar" });

  if (await toggle.isVisible()) {
    await expect(toggle.getByRole("button", { name: "Rascunho" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  }

  await expect(page.getByRole("textbox", { name: "Texto da redação" })).toBeVisible();
}

async function box(target: Locator) {
  const rect = await target.evaluate((node) => node.getBoundingClientRect().toJSON());

  return rect as DOMRect;
}
