import { expect, test } from "../../inputs/browser";

import { expectSlide } from "./index";

test("avançar e voltar no histórico inverte o movimento entre seções", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas");
  const sections = page.getByRole("navigation", { name: "Seções de estudo" });
  const lessons = sections.getByRole("link", { name: "Aulas", exact: true });
  const questions = sections.getByRole("link", { name: "Questões", exact: true });
  await sections.locator(".tabRail[data-painted]").waitFor();

  await questions.click();
  await expect(questions).toHaveAttribute("aria-current", "page");
  await expectSlide(page, "route", "forward");

  await page.goBack();
  await expect(lessons).toHaveAttribute("aria-current", "page");
  await expectSlide(page, "route", "back");

  await page.goForward();
  await expect(questions).toHaveAttribute("aria-current", "page");
  await expectSlide(page, "route", "forward");
});

test("o movimento reduzido permite trocar de seção sem deslocar a página", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/aulas");
  const sections = page.getByRole("navigation", { name: "Seções de estudo" });
  const questions = sections.getByRole("link", { name: "Questões", exact: true });
  await sections.locator(".tabRail[data-painted]").waitFor();

  await questions.click();
  await expect(questions).toHaveAttribute("aria-current", "page");
  await expect(page.locator("html")).not.toHaveAttribute("data-turn");
  await expect(page.locator(".routeView")).toHaveCSS("animation-name", "none");
});
