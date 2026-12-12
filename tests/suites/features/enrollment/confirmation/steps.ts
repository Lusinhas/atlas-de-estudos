import { expect, type Page } from "@playwright/test";
import type { Inbox } from "~/platform/mail/inbox";

export async function openRegistration(page: Page, origin: string) {
  await page.goto(`${origin}/?conta=entrar`);
  await expect(page).toHaveURL(`${origin}/?acesso=entrar`);
  await expect(page.getByRole("link", { name: /reenviar/i })).toHaveCount(0);
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("link", { name: "Criar conta", exact: true }).click();
  const back = dialog.getByRole("link", { name: "Voltar para a entrada" });
  await expect(back).toHaveClass(/\bidentity-back\b/);
  await back.click();
  await expect(page).toHaveURL(`${origin}/?acesso=entrar`);

  return back;
}

export async function resend(page: Page, inbox: Inbox, email: string) {
  const first = await inbox.link(email, "verificar");
  const delivery = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/student/resend",
  );
  await page.getByRole("button", { name: "Reenviar e-mail" }).click();
  const response = await delivery;
  expect(response.status()).toBe(202);
  expect(response.request().postDataJSON().email === email).toBe(true);
  const second = await inbox.link(email, "verificar");
  expect(first.hash !== second.hash).toBe(true);

  return second;
}

export async function expectGuide(page: Page) {
  const card = page.getByRole("main");
  await expect(card.locator("a.identity-back")).toHaveCount(0);
  const guide = card.getByRole("region", { name: "Como confirmar" });
  await expect(guide.getByRole("listitem")).toHaveCount(3);
  const login = card
    .locator(".identity-actions")
    .getByRole("link", { name: "Voltar para a entrada" });
  await expect(login).toHaveAttribute("href", "/?conta=entrar");
  await expect(login).toHaveClass(/\bprimary\b/);
  const verify = page.getByRole("button", { name: "Verificar e-mail" });
  await expect(verify).toHaveCount(0);
  await expect(page.getByRole("button", { name: /reenviar/i })).toHaveCount(0);
}

export function markEntrance(page: Page) {
  return page.evaluate(() => {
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
}
