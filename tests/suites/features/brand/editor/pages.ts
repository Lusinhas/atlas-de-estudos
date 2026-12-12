import { type Browser, expect, type Page } from "@playwright/test";
import { brand, custom, type Saved } from "~/features/brand/support/identity";
import { test } from "~/platform/hosting/site";
import { iconUrl } from "./home";

export async function checkDocuments(page: Page, origin: string, saved: Saved) {
  await test.step("o manifesto, o ícone, a documentação e o leitor usam a identidade", async () => {
    const manifest = await (
      await page.request.get(`${origin}/manifest.webmanifest`)
    ).json();
    const icon = await page.request.get(`${origin}${iconUrl(saved)}`);

    expect(manifest).toMatchObject({
      name: custom.name,
      short_name: custom.shortName,
      icons: [{ src: iconUrl(saved), sizes: "480x480" }],
    });
    expect(icon.status()).toBe(200);
    expect(icon.headers()["content-type"]).toBe("image/png");

    await page.goto(`${origin}/api/docs`);
    await expect(page).toHaveTitle(`Documentação da API · ${custom.name}`);
    await expect(brand(page)).toHaveAccessibleName(`${custom.name}, início`);
    await expect(page.locator("#swagger-ui .info .title")).toContainText(
      `API do ${custom.name}`,
    );

    await page.goto(`${origin}/caderno/sem-rede/leitor.html`);
    const reader = page.locator(".nb-readerbar");
    await expect(reader.locator(".brand img")).toHaveAttribute("src", iconUrl(saved));
    await expect(reader.locator(".brand")).toHaveText(custom.shortName);
    await expect(reader.getByRole("link")).toHaveCount(0);
    await expect(
      page.getByRole("heading", { name: "Nenhuma aula baixada neste aparelho" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Baixar aulas para estudar sem rede" }),
    ).toHaveAttribute("href", "/caderno/sem-rede");
  });
}

export async function checkWithoutScript(browser: Browser, origin: string) {
  await test.step("o HTML sem JavaScript já traz o nome configurado", async () => {
    const context = await browser.newContext({ javaScriptEnabled: false });
    const visitor = await context.newPage();

    try {
      await visitor.goto(origin);
      await expect(visitor).toHaveTitle(
        `${custom.name} · Aulas, questões e provas de vestibular`,
      );
      await expect(brand(visitor).locator(".brand-name")).toHaveText(custom.shortName);
    } finally {
      await context.close();
    }
  });
}
