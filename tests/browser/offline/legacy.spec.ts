import { expect, test } from "@playwright/test";

import { lesson } from "../study/fixture";
import { installOldPacket } from "./fixture";

test("recupera sem novo download a mídia de um pacote do leitor anterior", async ({
  context,
  page,
}) => {
  await page.goto("/caderno/sem-rede");
  const id = await installOldPacket(page);

  await page.reload();
  const saved = page.getByRole("link", { name: "Abrir sem rede" });
  await expect(saved).toBeVisible();
  const link = await saved.getAttribute("href");
  if (!link) {
    throw new Error("O pacote recuperado deve oferecer um endereço para o leitor.");
  }
  expect(link).toContain(lesson);
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  const media = page.waitForResponse((response) => {
    const url = new URL(response.url());
    return url.pathname === `/caderno/sem-rede/figura/${lesson}/${id}` && response.ok();
  });
  await page.goto(link);
  await expect(
    page.getByRole("heading", { name: "Frações", exact: true }),
  ).toBeVisible();
  expect((await media).fromServiceWorker()).toBe(true);
  const image = page.getByRole("img", { name: "Figura local da aula" }).first();
  await expect
    .poll(() => image.evaluate((node: HTMLImageElement) => node.naturalWidth))
    .toBeGreaterThan(0);
});
