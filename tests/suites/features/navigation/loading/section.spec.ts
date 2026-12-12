import { expect, test } from "@playwright/test";
import { section } from "./pace";
import { watchBar, watchMarker } from "./probes";

test("o carregamento da seção sinaliza a espera e respeita movimento reduzido", async ({
  page,
}) => {
  const reduced = page.viewportSize()?.width === 390;
  await page.emulateMedia({ reducedMotion: reduced ? "reduce" : "no-preference" });
  await page.goto("/");

  const loading = await watchBar(page);

  const send = Promise.withResolvers<void>();
  await page.route("**/aulas", async (route) => {
    await send.promise;
    await route.continue();
  });

  const lessons = await section(page, "Aulas");
  const home = await section(page, "Início");
  const marking = await watchMarker(page, home);
  const visit = lessons.click({ noWaitAfter: true });

  try {
    const bar = [
      "true",
      "fixed",
      "3px",
      reduced ? "0s" : "1.2s",
      reduced ? "" : "scaleX(0.94)",
    ];
    await expect(loading.values).resolves.toEqual(bar);
    for (const difference of await marking.values) {
      expect(Math.abs(difference)).toBeLessThan(0.5);
    }
  } finally {
    send.resolve();
    await visit;
  }

  await expect(page).toHaveURL(/\/aulas$/);
  await expect(page.getByRole("main")).not.toHaveAttribute("aria-busy", "true");
});
