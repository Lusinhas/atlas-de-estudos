import { expect, test } from "@playwright/test";
import { section } from "~/features/navigation/loading/pace";

test("no celular, a gaveta desliza para fora antes de a página trocar", async ({
  page,
  hasTouch,
}) => {
  test.skip(!hasTouch, "A gaveta existe abaixo de 1024 px.");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas");
  await page.evaluate(() => {
    window.addEventListener(
      "pageswap",
      () => {
        const drawer = document.getElementById("secoes");
        const state = drawer && {
          open: drawer.matches(":popover-open"),
          shown: getComputedStyle(drawer).display !== "none",
          running: drawer.getAnimations().length,
        };
        sessionStorage.setItem("drawer-swap", JSON.stringify(state));
      },
      { once: true },
    );
  });

  await (await section(page, "Questões")).click();
  await expect(page).toHaveURL(/\/questoes$/);
  const swap = await page.evaluate(() => sessionStorage.getItem("drawer-swap"));

  expect(JSON.parse(swap ?? "null")).toEqual({ open: false, shown: false, running: 0 });
});
