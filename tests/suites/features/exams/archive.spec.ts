import { expect, test } from "@playwright/test";
import { closeBrowser, fixture } from "~/platform/hosting";
import { panelLayout } from "./layout";

test("o arquivo acomoda zero, uma ou muitas instituições e preserva os filtros", async ({
  page,
}) => {
  const site = await fixture(0, false);

  try {
    const archive = new URL("/provas", site.origin);
    const db = await site.host.getD1Database("DB", "atlas-backend");
    const insert = db.prepare(`
      INSERT INTO institutions (id, slug, name, short_name, created_at)
      VALUES (?1, ?1, ?2, ?2, CURRENT_TIMESTAMP)
    `);
    await page.goto(archive.href);

    const empty = page.getByRole("region", { name: "Instituições", exact: true });
    await expect(empty).toContainText("Nenhuma banca no acervo");
    await expect(empty.getByRole("navigation")).toHaveCount(0);
    const none = await panelLayout(empty);
    const clear = page.getByRole("link", { name: "Limpar filtros" });
    await expect(clear).toBeHidden();
    await page.getByRole("searchbox", { name: "Pesquisar" }).fill("Fuvest");
    await expect(clear).toBeVisible();
    await clear.click();
    await expect(clear).toBeHidden();

    await insert.bind("local", "BL").run();
    archive.search = "anos=2025&busca=vestibular&pagina=2";
    await page.goto(archive.href);

    const panel = page.getByRole("region", { name: "Escolha uma instituição" });
    const choices = panel.getByRole("link");
    await expect(panel).toContainText("1 banca no acervo");
    await expect(choices).toHaveCount(1);
    const single = await panelLayout(panel);
    expect(none.width).toBeLessThan(single.width);
    expect(single.width).toBeLessThan(single.viewport);

    const local = panel.getByRole("link", { name: "BL", exact: true });
    await local.focus();
    await local.press("Enter");
    await expect(local).toHaveAttribute("aria-current", "true");
    const filters = new URL(page.url()).searchParams;
    expect(Object.fromEntries(filters)).toEqual({
      anos: "2025",
      busca: "vestibular",
      instituicoes: "local",
    });
    await local.click();
    await expect(local).not.toHaveAttribute("aria-current", "true");
    expect(new URL(page.url()).search).toBe("?anos=2025&busca=vestibular");

    const longName = "SuperintendênciaIntermunicipalDeAvaliaçãoEducacional";
    const names = [
      "Academia das Águas",
      "Centro de Estudos do Litoral",
      "Comissão de Educação e Pesquisa do Vale",
      "Escola dos Ipês",
      "Instituto da Serra",
      "Núcleo de Estudos",
      longName,
    ];
    await db.batch(names.map((name, index) => insert.bind(`banca-${index}`, name)));
    await page.reload();
    await expect(panel).toContainText("8 bancas no acervo");
    await expect(choices).toHaveCount(8);
    await expect(panel.getByRole("link", { name: longName })).toBeVisible();
    const many = await panelLayout(panel);
    expect(many.width).toBeGreaterThanOrEqual(single.width);
    if (single.viewport >= 801) {
      expect(single.width).toBeLessThan(many.width / 2);
    }
    expect(many.rows).toBeGreaterThan(1);
    expect(many.height).toBeGreaterThan(single.height);
    expect(many.contained && single.contained).toBe(true);
    expect([none.overflow, single.overflow, many.overflow]).toEqual([
      false,
      false,
      false,
    ]);

    const banner = page.locator("header").filter({
      has: page.getByRole("heading", { name: "Arquivo de provas" }),
    });
    const simulations = banner.getByRole("link", { name: "Explorar simulados" });
    await expect(simulations).toBeInViewport();
    await simulations.click();
    await expect(page).toHaveURL(new URL("/simulados", site.origin).href);
    await expect(page.getByRole("button", { name: "Iniciar simulado" })).toBeVisible();
  } finally {
    await closeBrowser(page, site);
  }
});
