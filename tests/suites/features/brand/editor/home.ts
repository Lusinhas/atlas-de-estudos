import { expect, type Page } from "@playwright/test";
import {
  brand,
  custom,
  drawIcon,
  type Saved,
  savedIdentity,
} from "~/features/brand/support/identity";
import { test } from "~/platform/hosting/site";

export async function editIdentity(page: Page) {
  const panel = page.getByRole("region", { name: "Nome e ícone do site" });
  const save = panel.getByRole("button", { name: "Salvar identidade" });
  const preview = (caption: string) => panel.getByRole("figure", { name: caption });

  await expect(
    page.getByRole("heading", { name: "Identidade do site", level: 1 }),
  ).toBeVisible();
  await expect(panel.getByText("Nome e ícone padrão em uso")).toBeVisible();
  await expect(save).toHaveAttribute("aria-disabled", "true");
  await panel.getByRole("textbox", { name: "Nome completo" }).fill(custom.name);
  await panel.getByRole("textbox", { name: "Nome curto" }).fill(custom.shortName);
  await panel.getByLabel("Escolher imagem").setInputFiles(await drawIcon(page));

  await expect(preview("Barra superior")).toContainText(custom.shortName);
  await expect(preview("Barra superior").locator("img")).toHaveAttribute(
    "src",
    /^blob:/,
  );
  await expect(preview("Aba do navegador")).toContainText(
    `Biblioteca de aulas · ${custom.name}`,
  );
  await expect(preview("Tela inicial do celular")).toContainText(custom.shortName);
  await expect(panel.getByText("Alterações ainda não salvas")).toBeVisible();

  const { sent, saved } = await savedIdentity(page, () => save.click());

  expect(sent).toMatchObject({ ...custom, icon: { upload: expect.any(String) } });
  expect(saved).toMatchObject({ ...custom, icon: { width: 480, height: 480 } });

  return saved;
}

export async function checkHome(page: Page, origin: string, saved: Saved) {
  await test.step("o Início mostra o nome, o ícone e os textos com o nome curto", async () => {
    await page.goto(origin);
    await expect(page).toHaveTitle(
      `${custom.name} · Aulas, questões e provas de vestibular`,
    );
    await expect(brand(page).locator(".brand-name")).toHaveText(custom.shortName);
    await expect(page.locator('meta[name="application-name"]')).toHaveAttribute(
      "content",
      custom.name,
    );
    await expect(page.locator('meta[property="og:site_name"]')).toHaveAttribute(
      "content",
      custom.name,
    );
    await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute(
      "href",
      iconUrl(saved),
    );
    await expect(
      page.getByRole("link", { name: `Conhecer o ${custom.shortName}` }),
    ).toBeVisible();
    await expect(
      page.getByRole("region", { name: `Sobre o ${custom.shortName}` }),
    ).toBeVisible();
    await expect(page.locator(".mast .search-open")).toHaveAttribute(
      "aria-label",
      `Buscar no ${custom.shortName}`,
    );
  });

  await test.step("no trilho e na gaveta a marca continua com o ícone", async () => {
    const collapse = page.getByRole("button", { name: "Recolher menu" });

    if (await collapse.isVisible()) {
      await collapse.click();
      await expect(page.locator("html")).toHaveAttribute("data-menu", "collapsed");
    } else {
      await page.getByRole("button", { name: "Abrir menu" }).click();
      await expect(page.locator("#secoes")).toBeVisible();
      await page.keyboard.press("Escape");
    }

    await expect(brand(page).locator("img")).toBeVisible();
    await expect(brand(page).locator("img")).toHaveAttribute("src", iconUrl(saved));
  });
}

export function iconUrl(saved: Saved) {
  return saved.icon?.url ?? "";
}
