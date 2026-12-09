import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a exclusão de um registro pede confirmação e pode ser cancelada", async ({
  page,
  site,
}) => {
  const headers = { Origin: site.origin };
  await enterTeam(page, site);
  const { csrfToken } = await (
    await page.request.get(`${site.origin}/api/admin/me`)
  ).json();
  const created = await page.request.post(`${site.origin}/api/admin/institutions`, {
    headers: { ...headers, "X-CSRF-Token": csrfToken },
    data: {
      name: "Instituto descartável",
      shortName: "ID",
      slug: "instituto-descartavel",
    },
  });
  expect(created.ok()).toBe(true);
  const { id } = await created.json();
  await page.goto(`${site.origin}/admin/instituicoes/${encodeURIComponent(id)}`);

  const remove = page.getByRole("button", { name: "Excluir registro" });
  const dialog = page.getByRole("dialog", { name: "Excluir este registro?" });
  await remove.click();
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole("button", { name: "Cancelar" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(remove).toBeFocused();

  await remove.click();
  const deleted = page.waitForResponse(
    (response) => response.request().method() === "DELETE",
  );
  await dialog.getByRole("button", { name: "Excluir registro" }).click();
  expect((await deleted).ok()).toBe(true);
  await expect(page).toHaveURL(`${site.origin}/admin/instituicoes`);
  const records = page.getByRole("table", { name: "Instituições" });
  await expect(records.getByRole("rowheader")).toHaveCount(1);
  await expect(records).not.toContainText("Instituto descartável");
});
