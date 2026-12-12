import { expect, type Locator, test } from "@playwright/test";
import { enter, studentSite } from "~/platform/accounts";
import { closeBrowser } from "~/platform/hosting";

test.use({ trace: "off", screenshot: "off", video: "off" });

test("a aparência da conta troca o tema e pausa as animações neste aparelho", async ({
  page,
}) => {
  const site = await studentSite();
  const root = page.locator("html");

  try {
    await enter(page, site.origin, site.first);
    await page.goto(`${site.origin}/conta/aparencia`);
    const themes = page.getByRole("radiogroup", { name: "Tema da interface" });
    await themes.getByRole("radio", { name: "Escuro" }).check();
    await expect(root).toHaveAttribute("data-theme", "dark");
    const cookies = await page.context().cookies(site.origin);
    expect(cookies.find((cookie) => cookie.name === "atlas_theme")?.value).toBe("dark");

    await page.reload();
    await expect(themes.getByRole("radio", { name: "Escuro" })).toBeChecked();
    await themes.getByRole("radio", { name: "Sistema" }).check();
    await expect(root).not.toHaveAttribute("data-theme");

    const toggle = page.getByRole("button", { name: "Pausar animações" });
    const width = await toggle.evaluate((node) => node.getBoundingClientRect().width);
    await centered(toggle);
    await toggle.click();
    await expect(root).toHaveAttribute("data-motion", "paused");
    const resume = page.getByRole("button", { name: "Retomar animações" });
    await expect(resume).toBeVisible();
    expect(await resume.evaluate((node) => node.getBoundingClientRect().width)).toBe(
      width,
    );
    await centered(resume);
    await resume.click();
    await expect(root).toHaveAttribute("data-motion", "running");
  } finally {
    await closeBrowser(page, site);
  }
});

test("a troca de tema inclui a seleção do menu e respeita a pausa", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/aulas");
  const appearance = page.getByRole("button", { name: "Aparência", exact: true });
  await appearance.click();
  const choices = page.locator("#aparencia-menu");
  const dark = choices.getByRole("radio", { name: "Escuro" });
  const motion = await dark.evaluate(async (input: HTMLInputElement) => {
    input.click();
    const transition = document.activeViewTransition;
    await transition?.ready;
    const root = document.documentElement;
    const name = getComputedStyle(root, "::view-transition-new(root)").animationName;
    const mark = document.querySelector(".sections-rail [aria-current] > svg");
    const icon = mark && getComputedStyle(mark).viewTransitionName;
    await transition?.finished;
    return { name, icon };
  });
  expect(motion).toEqual({ name: "ink-spread", icon: "none" });
  await choices.getByRole("button", { name: "Pausar animações" }).click();
  if (!(await choices.evaluate((node) => node.matches(":popover-open")))) {
    await appearance.click();
  }

  const light = choices.getByRole("radio", { name: "Claro" });
  expect(
    await light.evaluate((input: HTMLInputElement) => {
      input.click();
      return !!document.activeViewTransition;
    }),
  ).toBe(false);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

async function centered(button: Locator) {
  const box = await button.boundingBox();
  const icon = await button.locator(".motion-glyph").boundingBox();
  const label = await button.locator(".swap > :visible").boundingBox();

  if (!box || !icon || !label) {
    throw new Error("Falta o botão de animações, o ícone ou o rótulo.");
  }

  const left = icon.x - box.x;
  const right = box.x + box.width - label.x - label.width;

  expect(Math.abs(left - right)).toBeLessThan(1);
  expect(left).toBeLessThan(24);
}
