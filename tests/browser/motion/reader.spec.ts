import { expect, test } from "../../inputs/browser";

import { lesson } from "../study";
import { expectSlide } from "./index";

test("as fontes e as anotações seguem o mesmo ritmo ao abrir e fechar", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(lesson);
  await page.locator(".tabRail[data-painted]").waitFor();
  const timings = [];

  for (const title of ["Fontes da aula", "Minhas anotações"]) {
    const summary = page.locator("summary").filter({ hasText: title });
    const panel = summary.locator("..");

    for (const open of [true, false]) {
      const timing = await summary.evaluate((element) => {
        const body = element.nextElementSibling;

        if (!(element instanceof HTMLElement) || !(body instanceof HTMLElement)) {
          throw new Error("O painel está sem cabeçalho ou corpo.");
        }

        element.click();
        const [animation] = body.getAnimations();
        const effect = animation?.effect;

        if (!(effect instanceof KeyframeEffect)) {
          throw new Error("Transição do painel ausente.");
        }

        const { duration, easing } = effect.getTiming();
        const offsets = effect.getKeyframes().map((frame) => frame.computedOffset);

        return { duration: Number(duration), easing, offsets };
      });
      timings.push(timing);
      await expect(panel).not.toHaveAttribute("data-folding", /.+/);
      await expect.poll(() => panel.getAttribute("open")).toBe(open ? "" : null);
    }
  }

  expect(timings[0]?.duration).toBeGreaterThan(0);

  for (const timing of timings.slice(1)) {
    expect(timing).toEqual(timings[0]);
  }
});

test("o histórico troca a aba do leitor e preserva o bloqueio da Aula rápida", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(`${lesson}?modo=exercicios`);
  const modes = page.getByRole("navigation", { name: "Partes da aula" });
  const quick = modes.getByRole("link", { name: "Aula rápida", exact: true });
  const exercises = modes.getByRole("link", { name: "Exercícios", exact: true });
  const gate = page.getByRole("region", { name: "Liberar a Aula rápida" });
  const review = page.getByRole("article", { name: "Revisão rápida" });
  const larger = page.getByRole("button", { name: "Texto amplo" });
  await modes.locator("[data-painted]").waitFor();

  await larger.click();
  await expect(larger).toHaveAttribute("aria-pressed", "true");
  await quick.click();
  await expect(quick).toHaveAttribute("aria-current", "page");
  await expect(gate).toBeVisible();
  await expect(review).toHaveCount(0);
  await expectSlide(page, "reader", "forward");

  await page.goBack();
  await expect(exercises).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("article")).toContainText(
    "Quanto valem dois centímetros?",
  );
  await expectSlide(page, "reader", "back");

  await page.goForward();
  await expect(quick).toHaveAttribute("aria-current", "page");
  await expectSlide(page, "reader", "forward");
  await page.reload();
  await expect(gate).toBeVisible();
  await expect(review).toHaveCount(0);
  await expect(larger).toHaveCount(0);
  await exercises.click();
  await expect(larger).toHaveAttribute("aria-pressed", "true");
});
