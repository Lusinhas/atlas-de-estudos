import { expect, type Page } from "@playwright/test";
import { code } from "./authenticator";

export async function openSecurity(page: Page) {
  await page.waitForURL((url) => !url.searchParams.has("acesso"));
  await page.goto(new URL("/conta/seguranca", page.url()).href);
  await expect(
    page.getByRole("heading", { name: "Segurança", level: 1 }),
  ).toBeVisible();
}

export async function enrollPasskey(page: Page, password: string) {
  await openSecurity(page);
  await page.getByRole("button", { name: "Cadastrar chave de acesso" }).click();
  const dialog = page.getByRole("dialog", { name: "Configurar chave de acesso" });
  await dialog.getByLabel("Nome da chave de acesso").fill("Chave local");
  await dialog.getByLabel("Senha atual").fill(password);
  await dialog.getByRole("button", { name: "Continuar" }).click();
  await expect(dialog.getByText(/mesma chave de acesso/)).toBeVisible();
  const registry = await methods(page);
  expect(registry.passkeys).toEqual([]);
  await expect(page.getByRole("button", { name: "Remover Chave local" })).toHaveCount(
    0,
  );
  const refreshed = page.waitForResponse(
    (res) => new URL(res.url()).pathname === "/api/student/mfa",
  );
  await dialog.getByRole("button", { name: "Confirmar e ativar" }).click();
  await expect(page.getByRole("button", { name: "Remover Chave local" })).toBeVisible();

  const registryAfter: { passkeys: { id: string; label: string }[] } = await (
    await refreshed
  ).json();
  const key = registryAfter.passkeys.find((item) => item.label === "Chave local");
  if (typeof key?.id !== "string") {
    throw new Error("A passkey confirmada deve aparecer nos métodos da conta.");
  }

  return key.id;
}

export async function enrollTotp(page: Page, password: string) {
  await openSecurity(page);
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

  expect((await methods(page)).totp).toBe(false);
  const used = await code(uri, -1);
  await dialog.getByLabel("Código de seis dígitos").fill(used);
  await dialog.getByRole("button", { name: "Confirmar e ativar" }).click();
  await expect(dialog).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Remover aplicativo autenticador" }),
  ).toBeVisible();

  return { used, uri };
}

async function methods(page: Page) {
  return page.evaluate(async () => {
    const response = await fetch("/api/student/mfa");
    if (!response.ok) {
      throw new Error("A lista de métodos precisa estar disponível na sessão.");
    }

    return (await response.json()) as { totp: boolean; passkeys: unknown[] };
  });
}
