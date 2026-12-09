import { expect } from "@playwright/test";
import {
  brand,
  custom,
  savedIdentity,
  standard,
} from "~/features/brand/support/identity";
import { test } from "~/platform/hosting/site";
import { personalize } from "./personal";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("Restaurar padrão volta ao nome e ao ícone do Atlas em todo o site", async ({
  page,
  site,
}) => {
  await personalize(page, site);
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const restore = panel.getByRole("button", { name: "Restaurar padrão" });

  await expect(panel.getByText("Identidade personalizada em uso")).toBeVisible();
  await expect(brand(page)).toContainText(custom.shortName);
  await restore.click();
  await expect(panel.getByRole("textbox", { name: "Nome completo" })).toHaveValue(
    standard.name,
  );
  await expect(panel.getByRole("textbox", { name: "Nome curto" })).toHaveValue(
    standard.shortName,
  );
  await expect(
    panel.getByRole("figure", { name: "Barra superior" }).locator("img"),
  ).toHaveAttribute("src", "/favicon.svg");
  await expect(panel.getByText("Alterações ainda não salvas")).toBeVisible();
  await expect(restore).toHaveAttribute("aria-disabled", "true");
  await expect(restore).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
  await expect(restore).toHaveCSS("border-top-color", "rgba(0, 0, 0, 0)");

  const save = panel.getByRole("button", { name: "Salvar identidade" });
  const { sent, saved } = await savedIdentity(page, () => save.click());

  expect(sent).toEqual({ ...standard, icon: null });
  expect(saved).toMatchObject({ ...standard, icon: null });
  await expect(brand(page)).toHaveAccessibleName(`${standard.name}, início`);
  await expect(brand(page).locator("img")).toHaveAttribute("src", "/favicon.svg");
  await expect(page.locator('link[rel="icon"]')).toHaveAttribute(
    "href",
    "/favicon.svg",
  );
  await expect(panel.getByText("Nome e ícone padrão em uso")).toBeVisible();

  await page.goto(site.origin);
  await expect(page).toHaveTitle(
    `${standard.name} · Aulas, questões e provas de vestibular`,
  );
  await expect(
    page.getByRole("region", { name: `Sobre o ${standard.shortName}` }),
  ).toBeVisible();
  const manifest = await page.request.get(`${site.origin}/manifest.webmanifest`);
  expect((await manifest.json()).icons[0]).toMatchObject({ src: "/brand/192.png" });
});
