import { expect, type Page } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { activity, drafts, write } from "~/features/practice/drafts/editor";
import { enrol } from "~/platform/accounts";
import { finished } from "~/platform/browser";
import { test } from "~/platform/hosting/site";
import { expectOneWay, fieldFrames, offline, seedCopy, watchField } from "./frames";
import { expectGlide, foldSteps, holdFold } from "./glide";

type Site = Parameters<typeof enrol>[1];

test.describe.configure({ timeout: 90_000 });

test("abrir a cópia pelo aviso troca o aviso pela cópia num só movimento", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const open = await announce(page, site);

  await page.evaluate(watchField);
  await open.press("Enter");
  const copy = page.getByRole("region", { name: "Cópia de rascunho" });
  await expect(copy).toContainText(offline);
  expectOneWay(await fieldFrames(page));
  await expect(copy.getByRole("heading", { name: "Cópia de rascunho" })).toBeFocused();
});

test("sem movimento, o aviso dá lugar à cópia sem quadro vazio", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const open = await announce(page, site);

  await page.evaluate(watchField);
  await open.press("Enter");
  const copy = page.getByRole("region", { name: "Cópia de rascunho" });
  await expect(copy).toContainText(offline);
  const frames = await fieldFrames(page);
  expectOneWay(frames);
  expect(new Set(frames.map((frame) => frame.offset)).size).toBeLessThanOrEqual(2);
  await expect(copy.getByRole("heading", { name: "Cópia de rascunho" })).toBeFocused();
});

test("a cópia abre e fecha desenrolando a altura no painel do rascunho", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await saved(page, site);

  const copyId = await seedCopy(page);
  await page.addInitScript(holdFold);
  await page.goto(`${address(site, activity)}?copia=${copyId}`);
  const copy = page.getByRole("region", { name: "Cópia de rascunho" });
  await expect(copy).toContainText(offline);
  expectGlide(await page.evaluate(foldSteps));

  await copy.getByRole("link", { name: "Fechar cópia" }).click();
  await expect(page.locator(".wr-draft .fold[data-closing]")).toHaveCount(1);
  expectGlide(await page.evaluate(foldSteps));
  await expect(copy).toHaveCount(0);
});

async function saved(page: Page, site: Site) {
  await enrol(page, site);
  await page.goto(address(site, activity));
  await write(page, "Primeira versão");
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect
    .poll(() => drafts(page, site.origin), { timeout: 15_000 })
    .toEqual(["Primeira versão"]);
}

async function announce(page: Page, site: Site) {
  await saved(page, site);
  await seedCopy(page);
  await page.evaluate(() => window.dispatchEvent(new Event("atlas-notebook")));

  const open = page.getByRole("link", { name: "Abrir a cópia" });
  await expect(open).toBeVisible({ timeout: 15_000 });
  await finished(page);

  return open;
}
