import { expect, type Page } from "@playwright/test";
import { address } from "~/features/practice/context/address";
import { enrol } from "~/platform/accounts";
import { hydrated } from "~/platform/browser";
import { question } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test("os botões de gravação mantêm o foco e ignoram a repetição enquanto salvam", async ({
  page,
  site,
}) => {
  await enrol(page, site);
  await page.goto(address(site, `/questoes/${question}`));
  await expect.poll(() => notebookCreated(page)).toBe(true);
  const writes = await countWrites(page);
  const choice = page.getByRole("radio", { name: /A Um/ });
  await hydrated(choice);
  await choice.check();

  const submit = page.locator(".pr-answer-actions > button");
  await expect(submit).toBeEnabled();
  let release = await holdNotebook(page);
  await submit.focus();
  await page.keyboard.press("Enter");
  await expect(submit).toHaveAttribute("aria-disabled", "true");
  await expect(submit).toBeFocused();
  await page.keyboard.press("Enter");
  await release();

  await expect(page.getByText("Resposta incorreta", { exact: true })).toBeVisible();
  await expect(submit).toHaveAttribute("aria-disabled", "false");
  await expect(submit).toBeFocused();
  expect((await writes.jsonValue()).answer).toBe(1);

  await page.getByRole("radio", { name: "Cálculo" }).check();
  const save = page.locator(".pr-reason-save > button");
  release = await holdNotebook(page);
  await save.focus();
  await page.keyboard.press("Enter");
  await expect(save).toHaveText("Salvando…");
  await expect(save).toHaveAttribute("aria-disabled", "true");
  await expect(save).toBeFocused();
  await page.keyboard.press("Enter");
  await release();

  await expect(page.locator(".toast-card", { hasText: "Motivo salvo." })).toBeVisible();
  await expect(save).toBeFocused();
  expect((await writes.jsonValue()).setting).toBe(1);
});

function notebookCreated(page: Page) {
  return page.evaluate(async () =>
    (await indexedDB.databases()).some(({ name }) => name?.startsWith("atlas-vivo")),
  );
}

function countWrites(page: Page) {
  return page.evaluateHandle(() => {
    const counts: Record<string, number> = {};
    const put = IDBObjectStore.prototype.put;
    IDBObjectStore.prototype.put = function (value, key) {
      const collection = String(value?.collection);
      counts[collection] = (counts[collection] ?? 0) + 1;
      return put.call(this, value, key);
    };
    return counts;
  });
}

async function holdNotebook(page: Page) {
  const release = await page.evaluateHandle(async () => {
    const name = (await indexedDB.databases())
      .map((item) => item.name ?? "")
      .find((item) => item.startsWith("atlas-vivo"));
    const db = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open(name ?? "atlas-vivo");
      open.onsuccess = () => resolve(open.result);
      open.onerror = () => reject(open.error);
    });
    const records = db.transaction("records", "readwrite").objectStore("records");
    let held = true;
    const spin = () => {
      if (held) {
        records.count().onsuccess = spin;
      }
    };
    spin();

    return () => {
      held = false;
      db.close();
    };
  });

  return () => release.evaluate((free) => free());
}
