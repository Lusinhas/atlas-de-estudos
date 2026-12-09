import { expect } from "@playwright/test";
import { checkPending, enter, privateAddress, register } from "~/features/enrollment";
import { test } from "~/platform/mail/site";
import { expectGuide, markEntrance, openRegistration, resend } from "./steps";

test.use({
  trace: "off",
  video: "off",
  screenshot: "off",
  reducedMotion: "no-preference",
});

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
    const back = await openRegistration(page, site.origin);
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
    const second = await resend(page, site.inbox, email);
    expect(await privateAddress(page, email)).toBe(true);

    await page.reload();
    await expect(
      page.getByRole("heading", { name: "Confira seu e-mail" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`${site.origin}/?conta=verificar`);
    await expect(step).toHaveCSS("animation-name", "none");
    await expectGuide(page);
    const verify = page.getByRole("button", { name: "Verificar e-mail" });
    await markEntrance(page);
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
