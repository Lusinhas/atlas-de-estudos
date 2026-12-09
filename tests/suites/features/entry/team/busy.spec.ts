import { expect, type Locator } from "@playwright/test";
import { holdLogin } from "~/platform/accounts";
import { editor } from "~/platform/fixtures";
import { test } from "~/platform/hosting/site";

test.use({ trace: "off", video: "off", screenshot: "off" });

test("o botão em espera troca o rótulo sem mudar de largura e mostra a linha de espera", async ({
  page,
  site,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${site.origin}/admin`);
  await page.getByLabel("Usuário", { exact: true }).fill(editor);
  await page.getByLabel("Senha", { exact: true }).fill(crypto.randomUUID());
  const submit = page.getByRole("button", { name: "Entrar na área editorial" });
  const width = await submit.evaluate((node) => node.getBoundingClientRect().width);
  const attempts = await holdLogin(page);

  await submit.click();
  const pending = page.getByRole("button", { name: "Aguarde…" });
  await expect(pending).toHaveAttribute("data-busy");
  await expect(pending).toHaveAttribute("aria-disabled", "true");
  expect(await pending.evaluate((node) => node.getBoundingClientRect().width)).toBe(
    width,
  );
  expect(await line(pending)).toEqual({ animation: "atlas-busy", paused: false });
  await expect(pending.locator(".action-label")).toHaveCSS("opacity", "0");
  await expect(pending.locator(".action-busy")).toHaveCSS("opacity", "1");

  await page.evaluate(() => {
    document.documentElement.dataset.motion = "paused";
  });
  expect(await line(pending)).toEqual({ animation: "atlas-busy", paused: true });

  expect((await attempts.release()).status()).toBe(401);
  await expect(submit).not.toHaveAttribute("data-busy");
  await expect(submit.locator(".action-label")).toHaveCSS("opacity", "1");
  await expect(submit.locator(".action-busy")).toHaveCSS("opacity", "0");
});

function line(button: Locator) {
  return button.evaluate((node) => {
    const style = getComputedStyle(node, "::after");

    return {
      animation: style.animationName,
      paused: style.animationPlayState === "paused",
    };
  });
}
