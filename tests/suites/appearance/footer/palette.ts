import type { Locator } from "@playwright/test";

export async function palette(control: Locator) {
  const page = control.page();
  await page.emulateMedia({ reducedMotion: "reduce" });

  const read = (open: boolean, hover: boolean) =>
    control.evaluate(
      (el, state) => {
        if (
          el.matches(":hover") !== state.hover ||
          el.closest("details")?.open !== state.open
        ) {
          return "";
        }

        return getComputedStyle(el).backgroundColor;
      },
      { open, hover },
    );

  async function colors(open: boolean) {
    if ((await control.evaluate((el) => el.closest("details")?.open)) !== open) {
      await control.click({ force: true });
    }

    await page.mouse.move(0, 0);
    const resting = await read(open, false);
    await control.hover({ force: true });

    return [resting, await read(open, true)];
  }

  return { open: await colors(true), closed: await colors(false) };
}
