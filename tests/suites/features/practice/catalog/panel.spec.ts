import { expect, test } from "@playwright/test";

test("as ações de filtro cabem na janela e a escolha só vale após aplicar", async ({
  page,
  hasTouch,
}) => {
  await page.setViewportSize(
    hasTouch ? { width: 320, height: 640 } : { width: 1280, height: 650 },
  );
  await page.goto("/questoes");
  const open = page.getByRole("button", { name: /^(Mais filtros|Filtros)/ });
  await open.click();
  const panel = page.getByRole("dialog", { name: /^(Mais filtros|Filtros)/ });
  const apply = panel.getByRole("button", { name: "Aplicar filtros" });
  const clear = panel.getByRole("link", { name: "Limpar", exact: true });
  await expect(panel).toBeInViewport({ ratio: 1 });
  await expect(clear).toBeInViewport({ ratio: 1 });
  await expect(apply).toBeInViewport({ ratio: 1 });

  const kinds = panel.getByRole("group", { name: "Tipo" });
  const all = kinds.getByRole("radio", { name: "Todos" });
  const objective = kinds.getByRole("radio", { name: /^Objetiva/ });
  await all.focus();
  await page.keyboard.press("ArrowRight");
  await expect(objective).toBeChecked();
  await expect(page).toHaveURL(/\/questoes$/);
  await expect(apply).toBeInViewport({ ratio: 1 });
  await apply.click();
  await expect(page).toHaveURL(/tipos=objetiva/);

  await open.click();
  await expect(objective).toBeChecked();
  await clear.click();
  await expect(page).toHaveURL(/\/questoes$/);
  await open.click();
  await expect(all).toBeChecked();
});

test("o visto acompanha a opção e a troca respeita o movimento reduzido", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/questoes");
  await page.getByRole("button", { name: /^(Mais filtros|Filtros)/ }).click();
  const kinds = page.getByRole("group", { name: "Tipo" });
  const pair = kinds.locator(".filters-pair");
  const first = kinds.getByRole("radio", { name: "Todos" });
  const second = kinds.getByRole("radio", { name: /^Objetiva/ });
  const ticks = pair.locator(".icon");
  const duration = () =>
    pair.evaluate((el) => getComputedStyle(el, "::before").transitionDuration);

  await expect(second).toHaveAccessibleName("Objetiva 1");
  await expect(ticks.first()).toHaveCSS("opacity", "1");
  expect(await duration()).not.toBe("0s");
  await second.check();
  await expect(ticks.last()).toHaveCSS("opacity", "1");
  await expect(ticks.first()).toHaveCSS("opacity", "0");

  await page.emulateMedia({ reducedMotion: "reduce" });
  expect(await duration()).toBe("0s");
  await first.check();
  await expect(ticks.first()).toHaveCSS("opacity", "1");
  await expect(ticks.last()).toHaveCSS("opacity", "0");
});
