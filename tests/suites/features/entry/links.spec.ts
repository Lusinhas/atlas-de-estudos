import { expect, type Locator, test } from "@playwright/test";

const links = [
  ["Conhecer o Atlas", "/#plataforma"],
  ["Visitar a biblioteca", "/aulas"],
  ["Explorar provas", "/provas"],
  ["Conhecer a oficina", "/redacoes"],
  ["Conhecer o caderno", "/caderno"],
] as const;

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
      expect(hover.translate !== rest.translate, name).toBe(
        !hasTouch && motion === "no-preference",
      );
      expect(hover.fill !== rest.fill, name).toBe(!hasTouch);
      effects.push({
        hover: motionOf(hover),
        press: motionOf(press),
      });
    }

    for (const effect of effects.slice(1)) {
      expect(effect).toEqual(effects[0]);
    }
  });

  test(`Entrar acompanha o botão Conhecer o Atlas com movimento ${motion}`, async ({
    page,
    hasTouch,
  }) => {
    await page.emulateMedia({ reducedMotion: motion });
    await page.goto("/");
    const home = page.getByRole("link", { name: "Conhecer o Atlas" });
    const rest = await appearance(home, true);
    if (!hasTouch) {
      await home.hover();
    }

    const hover = await appearance(home);
    await page.mouse.move(0, 0);
    await home.press("Enter");
    await expect(page).toHaveURL(/#plataforma$/);
    const pressed = await page.evaluate(() => sessionStorage.getItem("link-press"));
    expect(pressed).not.toBeNull();

    await page.goto("/?conta=entrar");
    const button = page.getByRole("button", { name: "Entrar", exact: true });
    const password = page.getByLabel("Senha", { exact: true });
    await page.getByLabel("E-mail", { exact: true }).fill("visitante@example.test");
    await password.fill("tentativa de acesso local");
    await expect(button).toBeEnabled();
    expect(motionOf(await appearance(button, true))).toEqual(motionOf(rest));
    if (!hasTouch) {
      await button.hover();
      expect(motionOf(await appearance(button))).toEqual(motionOf(hover));
      await page.mouse.move(0, 0);
    }

    const submitted = page.waitForResponse("**/api/student/login");
    if (hasTouch) {
      await button.tap();
    } else {
      await password.press("Enter");
    }
    expect((await submitted).status()).toBe(401);
    const recorded = await page.evaluate(() => sessionStorage.getItem("link-press"));
    expect(recorded).not.toBeNull();
    expect(motionOf(JSON.parse(recorded ?? "null"))).toEqual(
      motionOf(JSON.parse(pressed ?? "null")),
    );
  });
}

function motionOf({
  translate,
  transform,
  properties,
  duration,
  easing,
}: Awaited<ReturnType<typeof appearance>>) {
  return { translate, transform, properties, duration, easing };
}

function appearance(link: Locator, captureClick = false) {
  return link.evaluate((anchor, capture) => {
    function style() {
      const css = getComputedStyle(anchor);
      const targets = Object.assign(
        {},
        ...anchor
          .getAnimations()
          .map((animation) =>
            (animation.effect as KeyframeEffect).getKeyframes().at(-1),
          ),
      );
      return {
        translate: String(targets.translate ?? css.translate),
        transform: String(targets.transform ?? css.transform),
        shadow: String(targets.boxShadow ?? css.boxShadow).replace(
          /rgba?\([^)]+\)\s*/g,
          "",
        ),
        fill: String(targets.backgroundColor ?? css.backgroundColor),
        properties: css.transitionProperty,
        duration: css.transitionDuration,
        easing: css.transitionTimingFunction,
      };
    }

    if (capture) {
      sessionStorage.removeItem("link-press");
      window.addEventListener(
        "click",
        () => {
          sessionStorage.setItem("link-press", JSON.stringify(style()));
        },
        { once: true },
      );
    }

    return style();
  }, captureClick);
}
