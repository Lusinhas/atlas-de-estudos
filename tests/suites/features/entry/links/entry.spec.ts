import { expect, test } from "@playwright/test";
import { appearance } from "./appearance";

for (const motion of ["no-preference", "reduce"] as const) {
  test(`Entrar acompanha o botão Explorar aulas com movimento ${motion}`, async ({
    page,
    hasTouch,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/");
    const home = page.getByRole("link", { name: "Explorar aulas" });
    const rest = await appearance(home, true);
    if (!hasTouch) {
      await home.hover();
    }

    const hover = await appearance(home);
    await page.mouse.move(0, 0);
    await home.press("Enter");
    await expect(page).toHaveURL(/\/aulas$/);
    const pressed = await page.evaluate(() => sessionStorage.getItem("link-press"));
    expect(pressed).not.toBeNull();

    await page.goto("/?conta=entrar");
    const button = page.getByRole("button", { name: "Entrar", exact: true });
    const password = page.getByLabel("Senha", { exact: true });
    await page.getByLabel("E-mail", { exact: true }).fill("visitante@example.test");
    await password.fill("tentativa de acesso local");
    await expect(button).toBeEnabled();
    expect(await appearance(button, true)).toEqual(rest);
    if (!hasTouch) {
      await button.hover();
      expect(await appearance(button)).toEqual(hover);
      await page.mouse.move(0, 0);
    }

    const submitted = page.waitForResponse("**/api/student/login");
    if (hasTouch) {
      await button.tap();
    } else {
      await password.press("Enter");
    }
    expect((await submitted).status()).toBe(401);
    expect(await page.evaluate(() => sessionStorage.getItem("link-press"))).toBe(
      pressed,
    );
  });
}
