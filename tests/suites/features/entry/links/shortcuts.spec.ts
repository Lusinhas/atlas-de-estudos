import { expect, test } from "@playwright/test";
import { appearance, links } from "./appearance";

for (const motion of ["no-preference", "reduce"] as const) {
  test(`os atalhos do Início acompanham o botão Conhecer o Atlas com movimento ${motion}`, async ({
    page,
    hasTouch,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    const effects = [];

    for (const [name, path] of links) {
      await page.goto("/");
      const link = page.getByRole("link", { name, exact: true });
      await page.mouse.move(0, 0);
      const rest = await appearance(link, true);

      if (!hasTouch) {
        await link.hover();
      }

      const hover = await appearance(link);
      let held: typeof rest | undefined;
      if (hasTouch) {
        await link.tap();
      } else if (motion === "no-preference") {
        await page.mouse.down();
        held = await appearance(link);
        await page.mouse.up();
      } else {
        await link.focus();
        await expect(link).toBeFocused();
        await link.press("Enter");
      }

      await expect(page).toHaveURL(new URL(path, page.url()).href);
      const reported = await page.evaluate(() => sessionStorage.getItem("link-press"));
      if (!reported) {
        throw new Error(`O link ${name} navegou sem registrar o estado pressionado.`);
      }

      const press: typeof rest = JSON.parse(reported);
      if (held) {
        expect(held, name).toEqual(press);
      }

      expect(press.shadow, name).not.toBe(rest.shadow);
      expect(press.translate !== rest.translate, name).toBe(motion === "no-preference");
      expect(hover.translate, name).toBe(rest.translate);
      expect(hover.shadow !== rest.shadow, name).toBe(!hasTouch);
      expect(hover.fill !== rest.fill, name).toBe(!hasTouch);
      effects.push({
        hover: { ...hover, fill: hover.fill !== rest.fill },
        press: { ...press, fill: press.fill !== rest.fill },
      });
    }

    for (const effect of effects) {
      expect(effect.press.shadow).not.toBe(effect.hover.shadow);
    }
  });
}
