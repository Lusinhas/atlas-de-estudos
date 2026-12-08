import { expect } from "@playwright/test";
import { test } from "~/platform/mail/site";

import { checkPending, enter, privateAddress, register } from "./index";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o cadastro reenvia a confirmação da própria conta e permite entrar após verificar", async ({
  page,
  site,
}) => {
  const db = await site.host.getD1Database("DB", "atlas-backend");
  const email = `${crypto.randomUUID()}@example.test`;
  const password = crypto.randomUUID();
  const requests: string[] = [];
  page.on("request", (request) => {
    requests.push(request.url(), request.headers().referer ?? "");
  });

  try {
    await db
      .prepare(`UPDATE student_settings SET registration_open=1,
        email_verification_required=1 WHERE id=1`)
      .run();
    await page.goto(`${site.origin}/?conta=entrar`);
    await expect(page).toHaveURL(`${site.origin}/?acesso=entrar`);
    await expect(page.getByRole("link", { name: /reenviar/i })).toHaveCount(0);
    const dialog = page.getByRole("dialog");
    await dialog.getByRole("link", { name: "Criar conta", exact: true }).click();
    const back = dialog.getByRole("link", { name: "Voltar para o login" });
    await expect(back).toHaveClass(/\bidentity-back\b/);
    await back.click();
    await expect(page).toHaveURL(`${site.origin}/?acesso=entrar`);
    await register(page, email, password);

    await expect(
      page.getByRole("heading", { name: "Confira seu e-mail" }),
    ).toBeVisible();
    const step = page.locator(".identity-content > .identity-step");
    await expect(step).toHaveCSS("animation-name", "atlas-rise");
    await expect(page).toHaveURL(`${site.origin}/?acesso=confirmacao`);
    await expect(back).toHaveAttribute("href", "/?acesso=entrar");
    await expect(page.getByLabel("E-mail", { exact: true })).toHaveCount(0);
    await checkPending(page, email, password);
    const first = await site.inbox.link(email, "verificar");
    const delivery = page.waitForResponse(
      (res) => new URL(res.url()).pathname === "/api/student/resend",
    );
    await page.getByRole("button", { name: "Reenviar e-mail" }).click();
    const response = await delivery;
    expect(response.status()).toBe(202);
    expect(response.request().postDataJSON().email === email).toBe(true);
    const second = await site.inbox.link(email, "verificar");
    expect(first.hash !== second.hash).toBe(true);
    expect(await privateAddress(page, email)).toBe(true);

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Confira seu e-mail" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${site.origin}/?conta=verificar`);
    await expect(step).toHaveCSS("animation-name", "none");
    const card = page.getByRole("main");
    await expect(card.locator("a.identity-back")).toHaveAttribute(
      "href",
      "/?conta=entrar",
    );
    const guide = card.getByRole("region", { name: "Como confirmar" });
    await expect(guide.getByRole("listitem")).toHaveCount(3);
    const login = card
      .locator(".identity-actions")
      .getByRole("link", { name: "Voltar para o login" });
    await expect(login).toHaveAttribute("href", "/?conta=entrar");
    await expect(login).toHaveClass(/\bprimary\b/);
    const verify = page.getByRole("button", { name: "Verificar e-mail" });
    await expect(verify).toHaveCount(0);
    await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
    await page.evaluate(() => {
      document.addEventListener("animationstart", (event) => {
        if (
          event.animationName === "atlas-rise" &&
          event.target instanceof HTMLElement &&
          event.target.matches(".identity-content > .identity-step")
        ) {
          event.target.dataset.entered = "";
        }
      });
    });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const opened = await page.evaluate(() => performance.timeOrigin);
    await page.goto(second.href);
    await expect(verify).toBeVisible();
    await expect(step).toHaveAttribute("data-entered", "");
    expect(await page.evaluate(() => performance.timeOrigin)).toBe(opened);
    expect(new URL(page.url()).hash.length).toBe(0);
    await verify.click();
    await expect(
      page.getByRole("heading", { name: "E-mail confirmado" }),
    ).toBeFocused();
    await expect(step).toHaveAttribute("data-entered", "");
    expect(await privateAddress(page, email)).toBe(true);
    const forbidden = [email, encodeURIComponent(email), second.hash.slice(1)];
    expect(
      requests.some((entry) => forbidden.some((value) => entry.includes(value))),
    ).toBe(false);

    await page
      .getByRole("main")
      .getByRole("link", { name: "Entrar", exact: true })
      .click();
    await enter(page, email, password);
  } finally {
    await page.context().close();
  }
});
