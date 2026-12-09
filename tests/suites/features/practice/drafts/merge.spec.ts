import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { secondDevice } from "~/platform/notebook";
import { activity, drafts, essay, show, write } from "./editor";

test.use({ reducedMotion: "reduce" });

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
