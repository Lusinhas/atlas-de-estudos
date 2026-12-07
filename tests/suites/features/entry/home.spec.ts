import { expect, type Locator, test } from "@playwright/test";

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
      /Seu mundo\s*de estudos/i,
    );
    await expect(
      page.getByRole("heading", { name: "Como você quer estudar hoje?" }),
    ).toBeVisible();
    await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);

    const html = await response.text();
    const dom = await page.content();
    expect(markers.results.length).toBeGreaterThan(0);
    for (const { title } of markers.results) {
      expect(!html.includes(title) && !dom.includes(title)).toBe(true);
    }
    expect(requests.filter((path) => path !== "/api/student/session")).toEqual([]);

    const login = page.getByRole("banner").getByRole("link", { name: "Entrar" });
    await expect(login).toHaveAttribute("title", "Entrar");
    await expect(login.locator("svg")).toBeVisible();
    await expect(login.getByText("Entrar", { exact: true })).toBeVisible({
      visible: (page.viewportSize()?.width ?? 0) > 720,
    });
    await login.click();
    await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
    await page.getByRole("link", { name: "Voltar ao início" }).click();
    await expect(page).toHaveURL(`${site.origin}/`);
    const search = page.getByRole("link", { name: "Entre para pesquisar no acervo" });
    await search.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.getByRole("button", { name: "Entrar", exact: true }),
    ).toBeVisible();
    expect(new URL(page.url()).searchParams.get("next")).toBe("/busca");
    await page.getByRole("link", { name: "Voltar ao início" }).click();

    await page.getByRole("link", { name: "Explorar aulas" }).click();
    await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
    expect(new URL(page.url()).searchParams.get("next")).toBe("/aulas");
  });

  test("o login anuncia cada recusa no topo sem deslocar o botão Entrar", async ({
    page,
  }) => {
    const message = "As credenciais são inválidas ou expiraram.";
    await page.goto(`${site.origin}/?conta=entrar`);
    await page.getByLabel("E-mail", { exact: true }).fill("visitante@example.test");
    await page.getByLabel("Senha", { exact: true }).fill("tentativa de acesso local");
    const submit = page.getByRole("button", { name: "Entrar", exact: true });
    await expect(submit).toBeEnabled();
    await submit.focus();
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    const position = () =>
      submit.evaluate((button) => button.getBoundingClientRect().top + scrollY);
    const card = page.locator('.toast-card[data-tone="error"]');

    for (const reducedMotion of ["no-preference", "reduce"] as const) {
      await page.emulateMedia({ reducedMotion });
      await page.locator(".identity-content").evaluate(async (panel) => {
        await Promise.allSettled(
          panel.getAnimations({ subtree: true }).map((a) => a.finished),
        );
      });
      const before = await position();
      const refused = page.waitForResponse(
        (response) => new URL(response.url()).pathname === "/api/student/login",
      );
      await submit.press("Enter");
      expect((await refused).status()).toBe(401);
      await expect(card).toBeInViewport({ ratio: 1 });
      await expect(card).toContainText(message);
      await expect(card).toHaveCSS(
        "animation-name",
        reducedMotion === "reduce" ? "none" : "toast-enter",
      );
      await expect(page.getByRole("alert").filter({ hasText: message })).toHaveCount(1);
      expect((await page.locator("body").ariaSnapshot()).split(message)).toHaveLength(
        2,
      );

      const offsets = await card.evaluate((node) => {
        const bounds = node.getBoundingClientRect();
        return [bounds.top, innerWidth - bounds.right];
      });
      expect(Math.min(...offsets)).toBeGreaterThanOrEqual(0);
      expect(Math.max(...offsets)).toBeLessThanOrEqual(32);
      await expect(submit).not.toHaveAttribute("data-pressed");
      await submit.evaluate((button) =>
        Promise.allSettled(button.getAnimations().map((motion) => motion.finished)),
      );
      expect(await position()).toBeCloseTo(before, 1);
      await card.getByRole("button", { name: "Fechar aviso" }).click();
      await expect(card).toHaveCount(0);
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

test("os caminhos do Início respondem ao mouse e a arte decorativa permanece estável", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  const card = page.locator(".path").first();
  const screen = page.locator(".welcome-screen");

  for (const reducedMotion of ["no-preference", "reduce"] as const) {
    await page.emulateMedia({ reducedMotion });
    await page.mouse.move(0, 0);
    const rest = await settled(card);
    const still = await settled(screen);

    if (hasTouch) {
      await screen.tap();
      expect(await settled(card)).toEqual(rest);
    } else {
      await card.hover();
      const active = await settled(card);

      expect(active.shadow).not.toBe(rest.shadow);
      expect(active.translate !== rest.translate).toBe(
        reducedMotion === "no-preference",
      );
      await screen.hover();
    }

    expect(await settled(screen)).toEqual(still);
    await page.mouse.move(0, 0);
    expect(await settled(card)).toEqual(rest);
  }
});

function settled(piece: Locator) {
  return piece.evaluate(async (element) => {
    await Promise.all(element.getAnimations().map((animation) => animation.finished));
    const style = getComputedStyle(element);

    return {
      translate: style.translate,
      transform: style.transform,
      shadow: style.boxShadow,
    };
  });
}
