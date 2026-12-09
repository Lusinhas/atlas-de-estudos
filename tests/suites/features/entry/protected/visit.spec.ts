import { expect, test } from "@playwright/test";
import { fixture } from "~/platform/hosting";

test.describe("instalação de acesso protegido", () => {
  let site: Awaited<ReturnType<typeof fixture>>;

  test.beforeAll(async () => {
    site = await fixture(0, true, true);
  });
  test.afterAll(async () => {
    await site?.close();
  });

  test("o visitante conhece o Atlas e escolhe quando entrar", async ({ page }) => {
    const db = await site.host.getD1Database("DB", "atlas-backend");
    const markers = await db
      .prepare("SELECT title FROM lessons UNION SELECT title FROM exams")
      .all<{ title: string }>();
    const requests: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.startsWith("/api/")) {
        requests.push(pathname);
      }
    });

    const response = await page.goto(site.origin);
    if (!response) {
      throw new Error("O Início precisa devolver um documento.");
    }

    expect(response.status()).toBe(200);
    await expect(page).toHaveURL(`${site.origin}/`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      /Preparação para o\s*vestibular/i,
    );
    await expect(page.getByRole("heading", { name: "Seções de estudo" })).toBeVisible();
    await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);

    const html = await response.text();
    const dom = await page.content();
    expect(markers.results.length).toBeGreaterThan(0);
    for (const { title } of markers.results) {
      expect(!html.includes(title) && !dom.includes(title)).toBe(true);
    }
    expect(requests.filter((path) => path !== "/api/student/session")).toEqual([]);
  });

  test("o menu Aparência abre sob o botão e acompanha a barra", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(site.origin);
    const trigger = page.getByRole("banner").getByRole("button", { name: "Aparência" });
    const menu = page.locator("#aparencia-menu");
    await trigger.click();
    await expect(menu).toBeVisible();
    await page.evaluate(() => scrollTo(0, 300));
    await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(0);

    const button = await trigger.boundingBox();
    const box = await menu.boundingBox();
    const width = page.viewportSize()?.width ?? 0;
    if (!button || !box) {
      throw new Error("O botão e o menu precisam estar na tela.");
    }

    const right = button.x + button.width;
    expect(box.y).toBeGreaterThanOrEqual(button.y + button.height);
    expect(box.x).toBeGreaterThanOrEqual(0);
    expect(box.x + box.width).toBeLessThanOrEqual(width);
    if (right >= box.width) {
      expect(Math.abs(box.x + box.width - right)).toBeLessThan(1);
    }
  });

  test("o aviso fecha sozinho depois que o botão perde o foco", async ({ page }) => {
    await page.clock.install();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${site.origin}/?conta=entrar`);
    await page.getByLabel("E-mail", { exact: true }).fill("visitante@example.test");
    const password = page.getByLabel("Senha", { exact: true });
    await password.fill("tentativa de acesso local");
    await page.getByRole("button", { name: "Entrar", exact: true }).press("Enter");

    const card = page.locator('.toast-card[data-tone="error"]');
    await expect(card).toBeVisible();
    const close = card.getByRole("button", { name: "Fechar aviso" });
    await close.focus();
    await page.clock.fastForward(6000);
    await expect(close).toBeFocused();

    await password.focus();
    await page.clock.fastForward(6000);
    await expect(card).toHaveCount(0);
    await expect(password).toBeFocused();
  });
});
