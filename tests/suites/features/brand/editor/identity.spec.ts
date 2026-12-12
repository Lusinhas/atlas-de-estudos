import { expect } from "@playwright/test";
import { brand, custom } from "~/features/brand/support/identity";
import { enterTeam } from "~/platform/accounts";
import { test } from "~/platform/hosting/site";
import { checkHome, editIdentity, iconUrl } from "./home";
import { checkDocuments, checkWithoutScript } from "./pages";
import { checkPublicBar } from "./public";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("a administração troca o nome e o ícone e a marca muda em todo o site", async ({
  browser,
  page,
  site,
}) => {
  test.setTimeout(120_000);
  await enterTeam(page, site);
  await page.goto(`${site.origin}/admin/identidade`);

  const saved = await editIdentity(page);

  await test.step("a própria página adota a identidade salva", async () => {
    await expect(page.locator(".toast")).toContainText("Identidade salva.");
    await expect(brand(page)).toHaveAccessibleName(`${custom.name}, início`);
    await expect(brand(page)).toContainText(custom.shortName);
    await expect(brand(page).locator("img")).toHaveAttribute("src", iconUrl(saved));
    await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
      "href",
      iconUrl(saved),
    );
    await expect(page).toHaveTitle(
      `Identidade do site · Área editorial · ${custom.name}`,
    );
    await expect(page.getByText("Identidade personalizada em uso")).toBeVisible();
  });

  await test.step("o painel e o menu de configurações conservam o que foi salvo", async () => {
    await page.reload();
    await expect(page.getByRole("textbox", { name: "Nome completo" })).toHaveValue(
      custom.name,
    );
    await expect(page.getByRole("textbox", { name: "Nome curto" })).toHaveValue(
      custom.shortName,
    );
    await expect(page.locator(".settings-nav .settings-back")).toHaveText(
      `Voltar ao ${custom.shortName}`,
    );
  });

  await checkHome(page, site.origin, saved);
  await checkDocuments(page, site.origin, saved);
  await checkWithoutScript(browser, site.origin);
  await checkPublicBar(browser, site, saved);
});
