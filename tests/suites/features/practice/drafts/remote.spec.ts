import { expect } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { secondDevice } from "~/platform/notebook";
import { activity, drafts, essay, show, write } from "./editor";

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
