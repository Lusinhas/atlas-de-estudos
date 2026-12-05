import { createHmac } from "node:crypto";
import { expect, type Page } from "@playwright/test";

export async function passkeys(page: Page) {
  const session = await page.context().newCDPSession(page);
  await session.send("WebAuthn.enable");
  await session.send("WebAuthn.addVirtualAuthenticator", {
    options: {
      protocol: "ctap2",
      transport: "internal",
      hasResidentKey: true,
      hasUserVerification: true,
      isUserVerified: true,
      automaticPresenceSimulation: true,
    },
  });

  return () => session.detach();
}

export async function code(uri: string, step = 0) {
  const timeLeft = 30_000 - (Date.now() % 30_000);
  if (timeLeft < 2500) {
    await Bun.sleep(timeLeft);
  }

  const url = new URL(uri);
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  const secret = url.searchParams.get("secret") ?? "";
  const bits = Array.from(secret, (letter) =>
    alphabet.indexOf(letter).toString(2).padStart(5, "0"),
  ).join("");
  const bytes = Buffer.from(
    (bits.match(/.{8}/g) ?? []).map((part) => Number.parseInt(part, 2)),
  );
  const counter = Buffer.alloc(8);
  counter.writeBigUInt64BE(BigInt(Math.floor(Date.now() / 30_000) + step));
  const digest = createHmac("sha1", bytes).update(counter).digest();
  const offset = digest[digest.length - 1] & 15;
  const value = digest.readUInt32BE(offset) & 0x7fffffff;

  return String(value % 1_000_000).padStart(6, "0");
}

export async function enrollTotp(page: Page, password: string) {
  await page
    .getByRole("button", { name: "Configurar aplicativo autenticador" })
    .click();
  const dialog = page.getByRole("dialog", {
    name: "Configurar aplicativo autenticador",
  });
  await dialog.getByLabel("Senha atual").fill(password);
  await dialog.getByRole("button", { name: "Continuar" }).click();
  const image = dialog.getByRole("img", { name: /Código QR/ });
  await expect(image).toBeVisible();
  expect(
    await image.evaluate((node) =>
      (node as HTMLImageElement).src.startsWith("data:image/svg+xml,"),
    ),
  ).toBe(true);
  const uri = await dialog
    .getByRole("link", { name: "Abrir no aplicativo autenticador" })
    .getAttribute("href");
  if (!uri) {
    throw new Error("A provisão local precisa informar o endereço do autenticador.");
  }

  const registry = await page.request.get(new URL("/api/student/mfa", page.url()).href);
  expect(registry.status()).toBe(200);
  expect((await registry.json()).totp).toBe(false);
  const used = await code(uri, -1);
  await dialog.getByLabel("Código de seis dígitos").fill(used);
  await dialog.getByRole("button", { name: "Confirmar e ativar" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Remover aplicativo autenticador" }),
  ).toBeVisible();

  return { used, uri };
}
