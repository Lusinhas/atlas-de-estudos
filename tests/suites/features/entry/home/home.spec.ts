import { expect, type Locator, test } from "@playwright/test";

import { fixture } from "~/platform/hosting";
import { entry } from "./entry";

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
      page.getByRole("heading", { name: "Comece por um caminho" }),
    ).toBeVisible();
    await expect(page.getByLabel("Senha", { exact: true })).toHaveCount(0);

    const html = await response.text();
    const dom = await page.content();
    expect(markers.results.length).toBeGreaterThan(0);
    for (const { title } of markers.results) {
      expect(!html.includes(title) && !dom.includes(title)).toBe(true);
    }
    expect(requests.filter((path) => path !== "/api/student/session")).toEqual([]);

    const login = await entry(page);
    await login.click();
    await expect(page.getByRole("heading", { name: "Entrar no Atlas" })).toBeVisible();
    await page.getByRole("dialog").getByRole("button", { name: "Fechar" }).click();
    await expect(page).toHaveURL(`${site.origin}/`);
    const preview = page
      .getByRole("link", { name: /^Aulas/ })
      .filter({ has: page.locator(".band-object") });
    await preview.click();
    await expect(
      page.getByRole("button", { name: "Entrar", exact: true }),
    ).toBeVisible();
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
        const bar =
          document.querySelector(".mast")?.getBoundingClientRect().bottom ?? 0;
        return [bounds.top - bar, innerWidth - bounds.right];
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

test("as linhas dos caminhos respondem ao mouse e a cena da abertura permanece estável", async ({
  page,
  hasTouch,
}) => {
  await page.goto("/");
  const card = page.locator(".paths .path-row").first();
  const screen = page.locator(".welcome-stage");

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

      expect(active.background).not.toBe(rest.background);
      await screen.hover();
    }

    expect(await settled(screen)).toEqual(still);
    await page.mouse.move(0, 0);
    expect(await settled(card)).toEqual(rest);
  }
});

test("os caminhos formam uma só lista na caixa, sem buraco em nenhuma largura", async ({
  page,
}) => {
  const phone = (page.viewportSize()?.width ?? 1440) < 1024;
  const widths = phone ? [320, 390, 720] : [1024, 1280, 1440];
  await page.goto("/");
  const region = page.getByRole("region", { name: "Comece por um caminho" });
  const rows = region.getByRole("link");

  await expect(region.locator(":scope > .sheet-head > h2")).toHaveText(
    "Comece por um caminho",
  );
  await expect(rows).toHaveCount(5);

  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    const edges = await rows.evaluateAll((links) =>
      links.map((link) => {
        const box = link.getBoundingClientRect();

        return `${Math.round(box.left)}:${Math.round(box.width)}`;
      }),
    );
    expect(new Set(edges).size, `${width}px`).toBe(1);
  }
});

test("os links das perguntas frequentes não quebram no meio do nome", async ({
  page,
}) => {
  await page.goto("/");
  const credits = page.locator(".faq-item").filter({ hasText: "Quem criou" });
  await credits.locator("summary").click();
  const links = credits.locator(".faq-answer p a");

  await expect(links).toHaveCount(3);
  for (const width of [320, 390, 1024]) {
    await page.setViewportSize({ width, height: 900 });
    const lines = await links.evaluateAll((items) =>
      items.map((link) => link.getClientRects().length),
    );
    expect(lines, `${width}px`).toEqual([1, 1, 1]);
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
      background: style.backgroundColor,
    };
  });
}
