import { expect, type Locator, type Page } from "@playwright/test";
import { seed } from "~/features/notebook/account/site";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { secondDevice } from "~/platform/notebook";
import { activity, drafts, essay, show, write } from "./editor";

const offline = "Texto do aparelho B escrito sem conexão.";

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

test("a cópia abre e fecha desenrolando a altura no painel do rascunho", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await enrol(page, site);
  await page.goto(address(site, activity));
  await write(page, "Primeira versão");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect
    .poll(() => drafts(page, site.origin), { timeout: 15_000 })
    .toEqual(["Primeira versão"]);

  const copyId = await seedCopy(page);
  await page.addInitScript(watchField);
  await page.goto(`${address(site, activity)}?copia=${copyId}`);
  const copy = page.getByRole("region", { name: "Cópia de rascunho" });
  await expect(copy).toContainText(offline);
  expectGlide(await fieldFrames(page));

  await page.evaluate(watchField);
  await copy.getByRole("link", { name: "Fechar cópia" }).click();
  await expect(copy).toHaveCount(0);
  expectGlide(await fieldFrames(page));
});

async function seedCopy(page: Page) {
  const essayId = activity.split("/").at(-1);
  const copyId = `${essayId}-copia-0f0e0d0c-0b0a-4908-8706-050403020100`;

  await seed(page, [
    {
      collection: "essay",
      recordId: copyId,
      value: { text: offline, title: "Rascunho (outro aparelho)" },
    },
  ]);

  return copyId;
}

function watchField() {
  const seen: number[] = [];
  const start = performance.now();
  const tick = () => {
    const panel = document.querySelector(".wr-draft");
    const field = document.querySelector<HTMLElement>("#rascunho");

    if (panel && field?.offsetHeight) {
      const offset =
        field.getBoundingClientRect().top - panel.getBoundingClientRect().top;
      seen.push(Math.round(offset));
    }

    if (performance.now() - start < 1500) {
      requestAnimationFrame(tick);
    }
  };

  Object.assign(window, { seen });
  requestAnimationFrame(tick);
}

async function fieldFrames(page: Page) {
  await page.waitForTimeout(1600);

  return page.evaluate(() => (window as unknown as { seen: number[] }).seen);
}

function expectGlide(seen: number[]) {
  const moving = seen.filter((value, index) => value !== seen[index - 1]);
  const steps = seen.slice(1).map((value, index) => Math.abs(value - seen[index]));
  const travel = Math.abs((seen.at(-1) ?? 0) - seen[0]);

  expect(travel, seen.join(" ")).toBeGreaterThan(100);
  expect(Math.max(...steps), seen.join(" ")).toBeLessThan(travel * 0.75);
  expect(moving.length, seen.join(" ")).toBeGreaterThanOrEqual(5);
}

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
