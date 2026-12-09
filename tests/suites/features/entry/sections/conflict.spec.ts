import { expect } from "@playwright/test";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("um conflito ao salvar recarrega as seções e explica o que mudou", async ({
  page,
  site,
}) => {
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/secoes`);
  await page.route(
    "**/api/admin/sections",
    async (route) => {
      if (route.request().method() !== "PATCH") {
        return route.fallback();
      }

      await route.fulfill({
        status: 409,
        json: { error: { code: "CONFLICT", message: "Conflito", requestId: "teste" } },
      });
    },
    { times: 1 },
  );
  const panel = page.getByRole("region", {
    name: "Seções visíveis para os estudantes",
  });
  const writing = panel.getByRole("switch", { name: "Redações", exact: true });
  const reload = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/sections" &&
      response.request().method() === "GET",
  );

  await writing.uncheck();
  await page.getByRole("button", { name: "Salvar seções" }).click();
  expect((await reload).status()).toBe(200);
  await expect(page.getByRole("alert")).toContainText("Outra pessoa mudou as seções");
  await expect(writing).toBeChecked();
  await expect(page.getByRole("button", { name: "Salvar seções" })).toHaveAttribute(
    "aria-disabled",
    "true",
  );
});
