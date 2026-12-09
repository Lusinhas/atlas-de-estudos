import { expect, type Page } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { secondDevice, serverRecords } from "~/platform/notebook";

const activity = "/redacoes/atividades/convocacao-comunitaria";
const essay = "Texto longo escrito no aparelho A com três parágrafos.";

test.use({ reducedMotion: "reduce" });

test("o rascunho de outro aparelho abre inteiro e não é sobrescrito", async ({
  page,
  site,
  browser,
}) => {
  await enrol(page, site);
  await page.goto(address(site, activity));
  await write(page, essay);
  await page.getByRole("button", { name: "Salvar rascunho" }).click();
  await expect
    .poll(() => drafts(page, site.origin), { timeout: 15_000 })
    .toEqual([essay]);

  const other = await secondDevice(browser, page);

  try {
    await other.page.goto(address(site, activity));
    await show(other.page);
    const field = other.page.getByRole("textbox", { name: "Texto da redação" });

    await expect(other.page.locator(".wr-draft-state")).toContainText(
      "Abrindo rascunho",
    );
    await expect(field).toHaveAttribute("readonly", "");

    other.release();
    await expect(field).toHaveValue(essay);
    await expect(field).not.toHaveAttribute("readonly", "");
    await expect(other.page.locator(".wr-draft-state")).toContainText(
      "Salvo na sua conta",
    );
  } finally {
    await other.context.close();
  }
});

test("quando os dois aparelhos mudam o rascunho, nenhum dos textos se perde", async ({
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
    await field.fill("Oi");
    await write(page, essay);
    await page.getByRole("button", { name: "Salvar rascunho" }).click();
    await other.page.getByRole("button", { name: "Salvar rascunho" }).click();
    await expect
      .poll(async () => (await drafts(page, site.origin)).sort(), { timeout: 15_000 })
      .toEqual(["Oi", essay].sort());
  } finally {
    await other.context.close();
  }
});

async function write(page: Page, text: string) {
  await show(page);
  await page.getByRole("textbox", { name: "Texto da redação" }).fill(text);
}

async function show(page: Page) {
  const toggle = page.getByRole("group", { name: "Mostrar" });

  if (await toggle.isVisible()) {
    await toggle.getByRole("button", { name: "Rascunho" }).click();
    await expect(page.getByRole("textbox", { name: "Texto da redação" })).toBeVisible();
  }
}

async function drafts(page: Page, origin: string) {
  const records = await serverRecords(page, origin);

  return records
    .filter((record) => record.collection === "essay")
    .map((record) => String(record.payload?.value?.text ?? ""));
}
