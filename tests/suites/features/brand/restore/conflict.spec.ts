import { expect } from "@playwright/test";
import { custom } from "~/features/brand/support/identity";
import { test } from "~/platform/hosting/site";
import { personalize } from "./personal";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("um conflito ao salvar recarrega a identidade e explica o que mudou", async ({
  page,
  site,
}) => {
  await personalize(page, site);
  await page.route(
    "**/api/admin/site",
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
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const short = panel.getByRole("textbox", { name: "Nome curto" });
  const save = panel.getByRole("button", { name: "Salvar identidade" });
  const reload = page.waitForResponse(
    (response) =>
      new URL(response.url()).pathname === "/api/admin/site" &&
      response.request().method() === "GET",
  );

  await short.fill("Vila");
  await save.click();
  expect((await reload).status()).toBe(200);
  await expect(page.getByRole("alert")).toContainText(
    "Outra pessoa mudou a identidade durante a edição",
  );
  await expect(short).toHaveValue(custom.shortName);
  await expect(save).toHaveAttribute("aria-disabled", "true");
});
